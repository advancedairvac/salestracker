import { PrismaPg } from "@prisma/adapter-pg";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "../generated/prisma/client.ts";

import {
  getCachedDatabaseRead,
  invalidateDatabaseCache,
  stableSerialize,
} from "@/lib/cache/database-cache";

const globalForPrisma = globalThis;

const MODEL_DELEGATES = new Set([
  "user",
  "customer",
  "opportunity",
  "followUpSchedule",
  "followUp",
  "notificationLog",
  "emailTemplate",
  "activity",
  "sale",
  "estimateAssignment",
]);

const READ_OPERATIONS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "count",
  "aggregate",
  "groupBy",
]);

const WRITE_OPERATIONS = new Set([
  "create",
  "createMany",
  "createManyAndReturn",
  "update",
  "updateMany",
  "updateManyAndReturn",
  "upsert",
  "delete",
  "deleteMany",
]);

function getDatabaseConnectionString() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) return connectionString;

  try {
    const parsedUrl = new URL(connectionString);
    const sslMode = parsedUrl.searchParams.get("sslmode")?.toLowerCase();

    // pg-connection-string warns that these legacy aliases will change
    // behavior in its next major version. State the intended verification.
    if (["prefer", "require", "verify-ca"].includes(sslMode)) {
      parsedUrl.searchParams.set("sslmode", "verify-full");
    }

    return parsedUrl.toString();
  } catch {
    return connectionString;
  }
}

function shouldBypassReadCache(model, operation) {
  // Keep authentication, authorization, and opportunity status checks live.
  if (["findUnique", "findUniqueOrThrow", "findFirst", "findFirstOrThrow"].includes(operation)) {
    return model === "User" || model === "Opportunity";
  }

  return false;
}

function wrapDelegate(model, delegate, { cacheReads, onWrite }) {
  return new Proxy(delegate, {
    get(target, property) {
      const operation = String(property);
      const original = Reflect.get(target, property, target);

      if (typeof original !== "function") return original;

      if (READ_OPERATIONS.has(operation) && cacheReads) {
        return (args) => {
          const cacheKey = `database:${model}:${operation}:${stableSerialize(args ?? {})}`;

          return getCachedDatabaseRead({
            key: cacheKey,
            bypass: shouldBypassReadCache(model, operation),
            loader: () => original.call(target, args),
          });
        };
      }

      if (WRITE_OPERATIONS.has(operation)) {
        return async (...args) => {
          onWrite?.();

          if (cacheReads) invalidateDatabaseCache();

          const result = await original.apply(target, args);

          if (cacheReads) invalidateDatabaseCache();

          return result;
        };
      }

      return original.bind(target);
    },
  });
}

function createEstimateAssignmentFallback(client) {
  // The checked-in Prisma client can lag behind schema.prisma. Keep estimate
  // assignment pages usable in that case; the regular generated delegate takes
  // precedence whenever it exists.
  const queryRaw = client.$queryRawUnsafe.bind(client);
  const selectAssignments = async (estimateIds = null) => {
    const values = Array.isArray(estimateIds) ? estimateIds.map(String) : null;
    const filter = values?.length
      ? `WHERE ea."serviceTitanEstimateId" IN (${values.map((_, index) => `$${index + 1}`).join(", ")})`
      : "";
    const rows = await queryRaw(
      `SELECT ea."serviceTitanEstimateId", ea.source, ea."salesmanId", ea."commissionEstimate",\n` +
        `       u.id AS "joinedSalesmanId", u.name AS "salesmanName"\n` +
        `FROM "EstimateAssignment" ea\n` +
        `LEFT JOIN "User" u ON u.id = ea."salesmanId"\n` +
        `${filter}`,
      ...(values?.length ? values : []),
    );

    return rows.map((row) => ({
      serviceTitanEstimateId: row.serviceTitanEstimateId,
      source: row.source,
      salesmanId: row.salesmanId,
      commissionEstimate: row.commissionEstimate,
      salesman: row.joinedSalesmanId
        ? { id: row.joinedSalesmanId, name: row.salesmanName }
        : null,
    }));
  };

  return {
    findMany: (args = {}) =>
      selectAssignments(args.where?.serviceTitanEstimateId?.in ?? null),
    upsert: async ({ where, create, update }) => {
      const estimateId = String(where.serviceTitanEstimateId);
      const data = { ...create, ...update };
      const [row] = await queryRaw(
        `INSERT INTO "EstimateAssignment" (id, "serviceTitanEstimateId", source, "salesmanId", "commissionEstimate", "updatedAt")\n` +
          `VALUES ($1, $2, $3::"LeadSource", $4, $5, CURRENT_TIMESTAMP)\n` +
          `ON CONFLICT ("serviceTitanEstimateId") DO UPDATE SET\n` +
          `  source = EXCLUDED.source,\n` +
          `  "salesmanId" = EXCLUDED."salesmanId",\n` +
          `  "commissionEstimate" = EXCLUDED."commissionEstimate",\n` +
          `  "updatedAt" = CURRENT_TIMESTAMP\n` +
          `RETURNING "serviceTitanEstimateId", source, "salesmanId", "commissionEstimate"`,
        randomUUID(),
        estimateId,
        data.source ?? null,
        data.salesmanId ?? null,
        Number(data.commissionEstimate ?? 0),
      );
      const [salesman] = row.salesmanId
        ? await queryRaw(`SELECT id, name FROM "User" WHERE id = $1`, row.salesmanId)
        : [];

      return {
        source: row.source,
        salesmanId: row.salesmanId,
        commissionEstimate: row.commissionEstimate,
        salesman: salesman ? { name: salesman.name } : null,
      };
    },
  };
}

function wrapPrismaClient(client, { cacheReads = true, onWrite = null } = {}) {
  const delegates = new Map();

  return new Proxy(client, {
    get(target, property) {
      if (property === "$transaction" && cacheReads) {
        return (input, ...options) => {
          const transaction = target.$transaction.bind(target);

          if (typeof input !== "function") {
            invalidateDatabaseCache();

            return transaction(input, ...options).then((result) => {
              invalidateDatabaseCache();
              return result;
            });
          }

          let transactionChangedData = false;

          return transaction(
            (transactionClient) =>
              input(
                wrapPrismaClient(transactionClient, {
                  cacheReads: false,
                  onWrite: () => {
                    transactionChangedData = true;
                  },
                }),
              ),
            ...options,
          ).then((result) => {
            if (transactionChangedData) invalidateDatabaseCache();
            return result;
          });
        };
      }

      if (typeof property === "string" && MODEL_DELEGATES.has(property)) {
        if (!delegates.has(property)) {
          const delegate = Reflect.get(target, property, target);
          const safeDelegate =
            property === "estimateAssignment" && !delegate
              ? createEstimateAssignmentFallback(target)
              : delegate;

          delegates.set(
            property,
            wrapDelegate(property[0].toUpperCase() + property.slice(1), safeDelegate, {
              cacheReads,
              onWrite,
            }),
          );
        }

        return delegates.get(property);
      }

      const value = Reflect.get(target, property, target);

      if (typeof value === "function") return value.bind(target);

      return value;
    },
  });
}

const createPrismaClient = () => {
  const client = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: getDatabaseConnectionString(),
      ssl: {
        rejectUnauthorized: true,
      },
    }),
  });

  return client;
};

export const prisma =
  globalForPrisma.prismaWithReadCache ??
  wrapPrismaClient(globalForPrisma.prisma ?? createPrismaClient());

export async function getSaleAutoAssignmentFlags() {
  return prisma.$queryRawUnsafe(
    `SELECT "serviceTitanJobId", "autoAssigned" FROM "Sale"`,
  );
}

export async function setSaleAutoAssignmentFlag(saleId, autoAssigned) {
  await prisma.$executeRawUnsafe(
    `UPDATE "Sale" SET "autoAssigned" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2`,
    Boolean(autoAssigned),
    saleId,
  );
  invalidateDatabaseCache();
}

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prismaWithReadCache = prisma;
  globalForPrisma.prisma = prisma;
}

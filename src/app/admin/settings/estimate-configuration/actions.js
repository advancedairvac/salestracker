"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PAGE_PATH = "/admin/settings/estimate-configuration";

export async function saveEstimateAssignment({
  serviceTitanEstimateId,
  source,
  salesmanId,
  commissionEstimate,
}) {
  try {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser || currentUser.role !== "ADMIN" || currentUser.status !== "ACTIVE") {
      return { success: false, message: "You are not authorized to perform this action." };
    }

    const estimateId = String(serviceTitanEstimateId || "").trim();
    if (!estimateId) {
      return { success: false, message: "Invalid ServiceTitan Estimate ID." };
    }

    const normalizedSource = source || null;
    if (normalizedSource && !["SELF_GENERATED", "COMPANY"].includes(normalizedSource)) {
      return { success: false, message: "Please select a valid source." };
    }

    if (salesmanId) {
      const salesman = await prisma.user.findFirst({
        where: {
          id: salesmanId,
          role: { in: ["ADMIN", "SALESPERSON"] },
          status: "ACTIVE",
        },
        select: { id: true },
      });
      if (!salesman) {
        return { success: false, message: "Selected salesperson is not available." };
      }
    }

    const parsedCommission = Number(commissionEstimate ?? 0);
    if (!Number.isFinite(parsedCommission) || parsedCommission < 0) {
      return { success: false, message: "Please enter a valid commission estimate." };
    }

    const assignment = await prisma.estimateAssignment.upsert({
      where: { serviceTitanEstimateId: estimateId },
      update: {
        source: normalizedSource,
        salesmanId: salesmanId || null,
        commissionEstimate: parsedCommission,
      },
      create: {
        serviceTitanEstimateId: estimateId,
        source: normalizedSource,
        salesmanId: salesmanId || null,
        commissionEstimate: parsedCommission,
      },
      select: {
        source: true,
        salesmanId: true,
        commissionEstimate: true,
        salesman: { select: { name: true } },
      },
    });

    revalidatePath(PAGE_PATH);
    revalidatePath("/admin/pipeline");
    revalidatePath("/salesperson/pipeline");

    return {
      success: true,
      message: "Estimate assignment saved successfully.",
      data: {
        source: assignment.source,
        salesmanId: assignment.salesmanId,
        salesmanName: assignment.salesman?.name || null,
        commissionEstimate: Number(assignment.commissionEstimate),
      },
    };
  } catch (error) {
    console.error("Save Estimate Assignment Error:", error);
    return { success: false, message: "Something went wrong while saving the assignment." };
  }
}

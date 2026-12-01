CREATE TABLE "EstimateAssignment" (
    "id" TEXT NOT NULL,
    "serviceTitanEstimateId" TEXT NOT NULL,
    "salesmanId" TEXT,
    "source" "LeadSource",
    "commissionEstimate" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EstimateAssignment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "EstimateAssignment_serviceTitanEstimateId_key"
ON "EstimateAssignment"("serviceTitanEstimateId");

CREATE INDEX "EstimateAssignment_salesmanId_idx"
ON "EstimateAssignment"("salesmanId");

CREATE INDEX "EstimateAssignment_source_idx"
ON "EstimateAssignment"("source");

ALTER TABLE "EstimateAssignment"
ADD CONSTRAINT "EstimateAssignment_salesmanId_fkey"
FOREIGN KEY ("salesmanId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

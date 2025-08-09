-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AllocationLine" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "allocationRunId" TEXT NOT NULL,
    "fundId" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    CONSTRAINT "AllocationLine_allocationRunId_fkey" FOREIGN KEY ("allocationRunId") REFERENCES "AllocationRun" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_AllocationLine" ("allocationRunId", "amountCents", "fundId", "id") SELECT "allocationRunId", "amountCents", "fundId", "id" FROM "AllocationLine";
DROP TABLE "AllocationLine";
ALTER TABLE "new_AllocationLine" RENAME TO "AllocationLine";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

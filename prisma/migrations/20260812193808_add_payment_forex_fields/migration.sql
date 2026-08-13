/*
  Warnings:

  - Added the required column `conversionRate` to the `Payment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `usdAmountCents` to the `Payment` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Payment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usdAmountCents" INTEGER NOT NULL,
    "conversionRate" REAL NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "paymentDate" DATETIME NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "proformaInvoiceId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Payment_proformaInvoiceId_fkey" FOREIGN KEY ("proformaInvoiceId") REFERENCES "ProformaInvoice" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Payment" ("amountPaise", "createdAt", "id", "mode", "paymentDate", "proformaInvoiceId", "referenceNumber", "updatedAt") SELECT "amountPaise", "createdAt", "id", "mode", "paymentDate", "proformaInvoiceId", "referenceNumber", "updatedAt" FROM "Payment";
DROP TABLE "Payment";
ALTER TABLE "new_Payment" RENAME TO "Payment";
CREATE INDEX "Payment_proformaInvoiceId_idx" ON "Payment"("proformaInvoiceId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

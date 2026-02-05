-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'MANAGER', 'OPERATOR');

-- CreateEnum
CREATE TYPE "AdvanceType" AS ENUM ('WEEKLY', 'ARREARS', 'OTHER');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'OPERATOR',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Route" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Route_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL,
    "idNo" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "place" TEXT,
    "phoneNo" TEXT,
    "category" TEXT NOT NULL DEFAULT 'Farmer',
    "bankName" TEXT,
    "bankAccNo" TEXT,
    "ifscCode" TEXT,
    "branchName" TEXT,
    "openingBal" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "frozen" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "routeId" TEXT NOT NULL,

    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Factory" (
    "id" TEXT NOT NULL,
    "idNo" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone1" TEXT,
    "phone2" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Factory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PurchaseRate" (
    "id" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "fRateA" DECIMAL(8,2) NOT NULL,
    "fRateB" DECIMAL(8,2) NOT NULL,
    "fRateC" DECIMAL(8,2) NOT NULL,
    "aRateA" DECIMAL(8,2) NOT NULL,
    "aRateB" DECIMAL(8,2) NOT NULL,
    "aRateC" DECIMAL(8,2) NOT NULL,
    "sRateA" DECIMAL(8,2) NOT NULL,
    "sRateB" DECIMAL(8,2) NOT NULL,
    "sRateC" DECIMAL(8,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PurchaseRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FactoryMonthlyRate" (
    "id" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "rateA" DECIMAL(8,2) NOT NULL,
    "rateB" DECIMAL(8,2) NOT NULL,
    "rateC" DECIMAL(8,2) NOT NULL,
    "factoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FactoryMonthlyRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdditionalRate" (
    "id" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "rateA" DECIMAL(8,2) NOT NULL,
    "rateB" DECIMAL(8,2) NOT NULL,
    "rateC" DECIMAL(8,2) NOT NULL,
    "supplierId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdditionalRate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Collection" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "qtyA" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "qtyB" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "qtyC" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "payment" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "receipt" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "remark" TEXT,
    "supplierId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Collection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FactorySale" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "qtyA" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "qtyB" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "qtyC" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "payment" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "advance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "factoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FactorySale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Advance" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "type" "AdvanceType" NOT NULL DEFAULT 'WEEKLY',
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "remark" TEXT,
    "supplierId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Advance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Arrear" (
    "id" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "openingBal" DECIMAL(12,2) NOT NULL,
    "totalQty" DECIMAL(10,2) NOT NULL,
    "totalAmount" DECIMAL(12,2) NOT NULL,
    "totalAdvance" DECIMAL(12,2) NOT NULL,
    "balanceAmt" DECIMAL(12,2) NOT NULL,
    "paidAmt" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "closingBal" DECIMAL(12,2) NOT NULL,
    "supplierId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Arrear_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArrearPayment" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "paid" DECIMAL(12,2) NOT NULL,
    "supplierId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArrearPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Settlement" (
    "id" TEXT NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "rateA" DECIMAL(8,2) NOT NULL,
    "rateB" DECIMAL(8,2) NOT NULL,
    "rateC" DECIMAL(8,2) NOT NULL,
    "totalQtyA" DECIMAL(10,2) NOT NULL,
    "totalQtyB" DECIMAL(10,2) NOT NULL,
    "totalQtyC" DECIMAL(10,2) NOT NULL,
    "amountA" DECIMAL(12,2) NOT NULL,
    "amountB" DECIMAL(12,2) NOT NULL,
    "amountC" DECIMAL(12,2) NOT NULL,
    "totalAmount" DECIMAL(12,2) NOT NULL,
    "totalAdvance" DECIMAL(12,2) NOT NULL,
    "arrears" DECIMAL(12,2) NOT NULL,
    "generated" BOOLEAN NOT NULL DEFAULT false,
    "supplierId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Settlement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Labour" (
    "id" TEXT NOT NULL,
    "idNo" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "dailyWage" DECIMAL(8,2) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Labour_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabourAttendance" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "present" BOOLEAN NOT NULL DEFAULT true,
    "overtime" DECIMAL(4,2) NOT NULL DEFAULT 0,
    "labourId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabourAttendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LabourPayment" (
    "id" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "daysWorked" INTEGER NOT NULL,
    "overtime" DECIMAL(6,2) NOT NULL,
    "grossAmt" DECIMAL(12,2) NOT NULL,
    "advance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "netAmt" DECIMAL(12,2) NOT NULL,
    "labourId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LabourPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancialYear" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FinancialYear_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Setting" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Setting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Route_code_key" ON "Route"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_idNo_key" ON "Supplier"("idNo");

-- CreateIndex
CREATE UNIQUE INDEX "Factory_idNo_key" ON "Factory"("idNo");

-- CreateIndex
CREATE UNIQUE INDEX "PurchaseRate_month_year_key" ON "PurchaseRate"("month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "FactoryMonthlyRate_factoryId_month_year_key" ON "FactoryMonthlyRate"("factoryId", "month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "AdditionalRate_supplierId_month_year_key" ON "AdditionalRate"("supplierId", "month", "year");

-- CreateIndex
CREATE INDEX "Collection_date_idx" ON "Collection"("date");

-- CreateIndex
CREATE UNIQUE INDEX "Collection_supplierId_date_key" ON "Collection"("supplierId", "date");

-- CreateIndex
CREATE INDEX "FactorySale_date_idx" ON "FactorySale"("date");

-- CreateIndex
CREATE UNIQUE INDEX "FactorySale_factoryId_date_key" ON "FactorySale"("factoryId", "date");

-- CreateIndex
CREATE INDEX "Advance_supplierId_month_year_idx" ON "Advance"("supplierId", "month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "Arrear_supplierId_month_year_key" ON "Arrear"("supplierId", "month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "Settlement_supplierId_month_year_key" ON "Settlement"("supplierId", "month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "Labour_idNo_key" ON "Labour"("idNo");

-- CreateIndex
CREATE UNIQUE INDEX "LabourAttendance_labourId_date_key" ON "LabourAttendance"("labourId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "LabourPayment_labourId_month_year_key" ON "LabourPayment"("labourId", "month", "year");

-- CreateIndex
CREATE UNIQUE INDEX "FinancialYear_code_key" ON "FinancialYear"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Setting_key_key" ON "Setting"("key");

-- AddForeignKey
ALTER TABLE "Supplier" ADD CONSTRAINT "Supplier_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "Route"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FactoryMonthlyRate" ADD CONSTRAINT "FactoryMonthlyRate_factoryId_fkey" FOREIGN KEY ("factoryId") REFERENCES "Factory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdditionalRate" ADD CONSTRAINT "AdditionalRate_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Collection" ADD CONSTRAINT "Collection_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FactorySale" ADD CONSTRAINT "FactorySale_factoryId_fkey" FOREIGN KEY ("factoryId") REFERENCES "Factory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Advance" ADD CONSTRAINT "Advance_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Arrear" ADD CONSTRAINT "Arrear_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Settlement" ADD CONSTRAINT "Settlement_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabourAttendance" ADD CONSTRAINT "LabourAttendance_labourId_fkey" FOREIGN KEY ("labourId") REFERENCES "Labour"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LabourPayment" ADD CONSTRAINT "LabourPayment_labourId_fkey" FOREIGN KEY ("labourId") REFERENCES "Labour"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

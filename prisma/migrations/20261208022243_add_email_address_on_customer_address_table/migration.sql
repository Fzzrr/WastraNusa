/*
  Warnings:

  - Added the required column `emailAddress` to the `customer_address` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "customer_address" ADD COLUMN     "emailAddress" TEXT NOT NULL;

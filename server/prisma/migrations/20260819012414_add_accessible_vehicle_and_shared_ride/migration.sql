-- AlterEnum
ALTER TYPE "VehicleType" ADD VALUE 'ACCESSIBLE';

-- AlterTable
ALTER TABLE "Ride" ADD COLUMN     "shared" BOOLEAN NOT NULL DEFAULT false;

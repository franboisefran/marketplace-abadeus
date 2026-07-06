-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "MessageType" ADD VALUE 'OFFER';
ALTER TYPE "MessageType" ADD VALUE 'COUNTER_OFFER';

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "offerAmount" DOUBLE PRECISION,
ADD COLUMN     "offerStatus" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "allowsOffers" BOOLEAN NOT NULL DEFAULT false;

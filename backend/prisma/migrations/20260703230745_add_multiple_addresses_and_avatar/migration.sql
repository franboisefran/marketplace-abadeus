-- DropIndex
DROP INDEX "Address_userId_key";

-- AlterTable
ALTER TABLE "Address" ADD COLUMN     "isDefault" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "title" TEXT DEFAULT 'Meu endereço';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarUrl" TEXT;

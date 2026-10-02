-- AlterTable
ALTER TABLE "espacios" ADD COLUMN     "permite_dia" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "permite_hora" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "precio_hora" DROP NOT NULL,
ALTER COLUMN "precio_dia" DROP NOT NULL;

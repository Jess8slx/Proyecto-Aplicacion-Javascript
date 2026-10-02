/*
  Warnings:

  - A unique constraint covering the columns `[nombre]` on the table `espacios` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "espacios_nombre_key" ON "espacios"("nombre");

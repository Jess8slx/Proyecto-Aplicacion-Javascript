-- CreateTable
CREATE TABLE "horario_semanal" (
    "dia_semana" INTEGER NOT NULL,
    "hora_apertura" TIME NOT NULL,
    "hora_cierre" TIME NOT NULL,
    "cerrado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "horario_semanal_pkey" PRIMARY KEY ("dia_semana")
);

-- CreateTable
CREATE TABLE "dias_especiales" (
    "fecha" DATE NOT NULL,
    "cerrado" BOOLEAN NOT NULL DEFAULT true,
    "hora_apertura" TIME,
    "hora_cierre" TIME,
    "motivo" TEXT,

    CONSTRAINT "dias_especiales_pkey" PRIMARY KEY ("fecha")
);

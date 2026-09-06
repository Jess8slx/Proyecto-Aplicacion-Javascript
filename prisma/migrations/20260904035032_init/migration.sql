-- CreateTable
CREATE TABLE "usuarios" (
    "id_usuario" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "telefono" TEXT,
    "password_hash" TEXT NOT NULL,
    "fecha_nacimiento" DATE,
    "foto_perfil" TEXT,
    "rol" INTEGER NOT NULL DEFAULT 2,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "espacios" (
    "id_espacio" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT,
    "capacidad" INTEGER NOT NULL,
    "precio_hora" DECIMAL(10,2) NOT NULL,
    "precio_dia" DECIMAL(10,2) NOT NULL,
    "estado" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "espacios_pkey" PRIMARY KEY ("id_espacio")
);

-- CreateTable
CREATE TABLE "facilidades" (
    "id_facilidad" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "facilidades_pkey" PRIMARY KEY ("id_facilidad")
);

-- CreateTable
CREATE TABLE "espacio_facilidad" (
    "id_espacio" TEXT NOT NULL,
    "id_facilidad" TEXT NOT NULL,

    CONSTRAINT "espacio_facilidad_pkey" PRIMARY KEY ("id_espacio","id_facilidad")
);

-- CreateTable
CREATE TABLE "horario_espacios" (
    "id_horario" TEXT NOT NULL,
    "id_espacio" TEXT NOT NULL,
    "dias_cron" TEXT NOT NULL,
    "hora_apertura" TIME NOT NULL,
    "hora_cierre" TIME NOT NULL,
    "cerrado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "horario_espacios_pkey" PRIMARY KEY ("id_horario")
);

-- CreateTable
CREATE TABLE "imagenes" (
    "id_imagen" TEXT NOT NULL,
    "id_espacio" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "orden" INTEGER DEFAULT 0,

    CONSTRAINT "imagenes_pkey" PRIMARY KEY ("id_imagen")
);

-- CreateTable
CREATE TABLE "reservas" (
    "id_reserva" TEXT NOT NULL,
    "id_usuario" TEXT NOT NULL,
    "id_espacio" TEXT NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3) NOT NULL,
    "estado" INTEGER NOT NULL DEFAULT 1,
    "precio_total" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservas_pkey" PRIMARY KEY ("id_reserva")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "facilidades_nombre_key" ON "facilidades"("nombre");

-- CreateIndex
CREATE INDEX "reservas_id_espacio_inicio_fin_idx" ON "reservas"("id_espacio", "inicio", "fin");

-- AddForeignKey
ALTER TABLE "espacio_facilidad" ADD CONSTRAINT "espacio_facilidad_id_espacio_fkey" FOREIGN KEY ("id_espacio") REFERENCES "espacios"("id_espacio") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "espacio_facilidad" ADD CONSTRAINT "espacio_facilidad_id_facilidad_fkey" FOREIGN KEY ("id_facilidad") REFERENCES "facilidades"("id_facilidad") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "horario_espacios" ADD CONSTRAINT "horario_espacios_id_espacio_fkey" FOREIGN KEY ("id_espacio") REFERENCES "espacios"("id_espacio") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "imagenes" ADD CONSTRAINT "imagenes_id_espacio_fkey" FOREIGN KEY ("id_espacio") REFERENCES "espacios"("id_espacio") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuarios"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservas" ADD CONSTRAINT "reservas_id_espacio_fkey" FOREIGN KEY ("id_espacio") REFERENCES "espacios"("id_espacio") ON DELETE CASCADE ON UPDATE CASCADE;

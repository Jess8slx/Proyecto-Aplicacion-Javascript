-- Script de inicialización de la base de datos
-- Docker lo ejecuta automáticamente al primer arranque del contenedor
-- Si el contenedor ya existe, este script NO se vuelve a ejecutar
-- Extensión necesaria para el constraint anti-doble-reserva (EXCLUDE + gist)


CREATE TABLE Usuarios (
    id_usuario       UUID PRIMARY KEY DEFAULT gen_random_uuid(), 
    Nombre           VARCHAR(100) NOT NULL,
    Apellido         VARCHAR(100) NOT NULL,
    Correo           VARCHAR(160) NOT NULL UNIQUE,
    telefono         VARCHAR(30),
    password_hash    VARCHAR(255) NOT NULL,
    fecha_nacimiento DATE,
    Foto_perfil      VARCHAR(500),
    -- rol: 1 = admin, 2 = cliente
    rol              SMALLINT NOT NULL DEFAULT 2 CHECK (rol IN (1, 2)),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE Espacios (
    id_espacio  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    Nombre      VARCHAR(150) NOT NULL,
    tipo        VARCHAR(50) NOT NULL,
    descripcion TEXT,
    capacidad   INTEGER NOT NULL CHECK (capacidad > 0),
    precio_hora NUMERIC(10,2) NOT NULL CHECK (precio_hora >= 0),
    precio_dia  NUMERIC(10,2) NOT NULL CHECK (precio_dia >= 0),
     -- estado: 1 = activo, 2 = inactivo (mantenimiento/baja)
    estado      SMALLINT NOT NULL DEFAULT 1 CHECK (estado IN (1, 2))
);

CREATE TABLE Facilidades (
    id_facilidad UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    Nombre       VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE Espacio_Facilidad (
    id_espacio   UUID NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    id_facilidad UUID NOT NULL REFERENCES Facilidades(id_facilidad) ON DELETE CASCADE,
    PRIMARY KEY (id_espacio, id_facilidad)
);

-- dias_cron usa la notación cron de "día de la semana": '1-5' (L-V), '0,6' (fin de semana), '*' (todos)
-- hora_apertura / hora_cierre se guardan siempre en UTC 
CREATE TABLE Horario_Espacios (
    id_horario    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_espacio    UUID NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    dias_cron     VARCHAR(20) NOT NULL,
    hora_apertura TIME NOT NULL,
    hora_cierre   TIME NOT NULL,
    cerrado       BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE Imagenes (
    id_imagen  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_espacio UUID NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    url        VARCHAR(500) NOT NULL,
    orden      INTEGER DEFAULT 0
);

CREATE TABLE Reservas (
    id_reserva   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario   UUID NOT NULL REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    id_espacio   UUID NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    inicio       TIMESTAMPTZ NOT NULL,
    fin          TIMESTAMPTZ NOT NULL,
    -- estado: 1 = confirmada, 2 = cancelada
    estado       SMALLINT NOT NULL DEFAULT 1 CHECK (estado IN (1, 2)),
    precio_total NUMERIC(10,2) NOT NULL CHECK (precio_total >= 0),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (fin > inicio)
);

CREATE INDEX idx_reservas_espacio_fechas ON Reservas (id_espacio, inicio, fin);
CREATE INDEX idx_espacios_estado ON Espacios (estado);
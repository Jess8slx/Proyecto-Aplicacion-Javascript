-- Script de inicialización de la base de datos
-- Docker lo ejecuta automáticamente al primer arranque del contenedor
-- Si el contenedor ya existe, este script NO se vuelve a ejecutar
-- Extensión necesaria para el constraint anti-doble-reserva (EXCLUDE + gist)

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE rol_usuario AS ENUM ('admin', 'cliente');
CREATE TYPE estado_espacio AS ENUM ('activo', 'inactivo');
CREATE TYPE estado_reserva AS ENUM ('confirmada', 'cancelada');

CREATE TABLE Usuarios (
    id_usuario       SERIAL PRIMARY KEY,
    Nombre           VARCHAR(100) NOT NULL,
    Apellido         VARCHAR(100) NOT NULL,
    Correo           VARCHAR(160) NOT NULL UNIQUE,
    telefono         VARCHAR(30),
    password_hash    VARCHAR(255) NOT NULL,
    fecha_nacimiento DATE,
    Foto_perfil      VARCHAR(500),
    rol              rol_usuario NOT NULL DEFAULT 'cliente',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE Espacios (
    id_espacio  SERIAL PRIMARY KEY,
    Nombre      VARCHAR(150) NOT NULL,
    tipo        VARCHAR(50) NOT NULL,
    descripcion TEXT,
    capacidad   INTEGER NOT NULL CHECK (capacidad > 0),
    precio_hora NUMERIC(10,2) NOT NULL CHECK (precio_hora >= 0),
    precio_dia  NUMERIC(10,2) NOT NULL CHECK (precio_dia >= 0),
    estado      estado_espacio NOT NULL DEFAULT 'activo'
);

CREATE TABLE Facilidades (
    id_facilidad SERIAL PRIMARY KEY,
    Nombre       VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE Espacio_Facilidad (
    id_espacio   INTEGER NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    id_facilidad INTEGER NOT NULL REFERENCES Facilidades(id_facilidad) ON DELETE CASCADE,
    PRIMARY KEY (id_espacio, id_facilidad)
);

-- dias_cron usa la notación cron de "día de la semana": '1-5' (L-V), '0,6' (fin de semana), '*' (todos)
-- hora_apertura / hora_cierre se guardan siempre en UTC (Guatemala = UTC-6)
CREATE TABLE Horario_Espacios (
    id_horario    SERIAL PRIMARY KEY,
    id_espacio    INTEGER NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    dias_cron     VARCHAR(20) NOT NULL,
    hora_apertura TIME NOT NULL,
    hora_cierre   TIME NOT NULL,
    cerrado       BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE Imagenes (
    id_imagen  SERIAL PRIMARY KEY,
    id_espacio INTEGER NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    url        VARCHAR(500) NOT NULL,
    orden      INTEGER DEFAULT 0
);

CREATE TABLE Reservas (
    id_reserva   SERIAL PRIMARY KEY,
    id_usuario   INTEGER NOT NULL REFERENCES Usuarios(id_usuario) ON DELETE CASCADE,
    id_espacio   INTEGER NOT NULL REFERENCES Espacios(id_espacio) ON DELETE CASCADE,
    inicio       TIMESTAMPTZ NOT NULL,
    fin          TIMESTAMPTZ NOT NULL,
    estado       estado_reserva NOT NULL DEFAULT 'confirmada',
    precio_total NUMERIC(10,2) NOT NULL CHECK (precio_total >= 0),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (fin > inicio)
);

ALTER TABLE Reservas
    ADD CONSTRAINT no_solapamiento_reservas
    EXCLUDE USING gist (
        id_espacio WITH =,
        tstzrange(inicio, fin) WITH &&
    )
    WHERE (estado <> 'cancelada');

CREATE INDEX idx_reservas_espacio_fechas ON Reservas (id_espacio, inicio, fin);
CREATE INDEX idx_espacios_estado ON Espacios (estado);
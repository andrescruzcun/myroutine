-- Esquema de la base de datos de MyRoutine (equivalente a backend/prisma/schema.prisma).
-- Ejecutar conectado a la base myroutine con el usuario myroutine.

CREATE TYPE "Prioridad" AS ENUM ('BAJA', 'MEDIA', 'ALTA');

CREATE TABLE "Usuario" (
    "id"         SERIAL PRIMARY KEY,
    "nombre"     TEXT NOT NULL,
    "correo"     TEXT NOT NULL,
    "contrasena" TEXT NOT NULL,
    "creadoEn"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "Usuario_correo_key" ON "Usuario" ("correo");

CREATE TABLE "Rutina" (
    "id"        SERIAL PRIMARY KEY,
    "nombre"    TEXT NOT NULL,
    "dias"      TEXT[] NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    CONSTRAINT "Rutina_usuarioId_fkey" FOREIGN KEY ("usuarioId")
        REFERENCES "Usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "Tarea" (
    "id"          SERIAL PRIMARY KEY,
    "titulo"      TEXT NOT NULL,
    "descripcion" TEXT,
    "fecha"       DATE NOT NULL,
    "hora"        TEXT,
    "prioridad"   "Prioridad" NOT NULL DEFAULT 'MEDIA',
    "completada"  BOOLEAN NOT NULL DEFAULT false,
    "usuarioId"   INTEGER NOT NULL,
    "rutinaId"    INTEGER,
    CONSTRAINT "Tarea_usuarioId_fkey" FOREIGN KEY ("usuarioId")
        REFERENCES "Usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Tarea_rutinaId_fkey" FOREIGN KEY ("rutinaId")
        REFERENCES "Rutina" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE "Horario" (
    "id"         SERIAL PRIMARY KEY,
    "dia"        TEXT NOT NULL,
    "horaInicio" TEXT NOT NULL,
    "horaFin"    TEXT NOT NULL,
    "actividad"  TEXT NOT NULL,
    "usuarioId"  INTEGER NOT NULL,
    CONSTRAINT "Horario_usuarioId_fkey" FOREIGN KEY ("usuarioId")
        REFERENCES "Usuario" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

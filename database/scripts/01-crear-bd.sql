-- Creación del usuario y de la base de datos de MyRoutine.
-- Ejecutar con un usuario administrador de PostgreSQL (por ejemplo, postgres).
-- La contraseña debe coincidir con la definida en DATABASE_URL (backend/.env).

CREATE USER myroutine WITH PASSWORD 'myroutine';
CREATE DATABASE myroutine OWNER myroutine;

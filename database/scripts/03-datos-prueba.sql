-- Datos de prueba de MyRoutine.
-- Usuario de demostración: demo@myroutine.com / MyRoutine2026 (hash bcrypt, costo 10).

INSERT INTO "Usuario" ("nombre", "correo", "contrasena") VALUES
    ('Usuario Demo', 'demo@myroutine.com', '$2b$10$JV3nUzn8c651NRVWsIv3neyWRmlkWnNxE.NXCcb7wXlhgsl8Gykhi');

INSERT INTO "Rutina" ("nombre", "dias", "usuarioId") VALUES
    ('Rutina matutina', ARRAY['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES'], 1);

-- Tareas plantilla de la rutina
INSERT INTO "Tarea" ("titulo", "descripcion", "fecha", "hora", "prioridad", "usuarioId", "rutinaId") VALUES
    ('Hacer ejercicio', '30 minutos de cardio', CURRENT_DATE, '06:00', 'ALTA', 1, 1),
    ('Revisar agenda del día', NULL, CURRENT_DATE, '07:30', 'MEDIA', 1, 1);

-- Tareas individuales
INSERT INTO "Tarea" ("titulo", "descripcion", "fecha", "hora", "prioridad", "completada", "usuarioId") VALUES
    ('Entregar taller de Arquitectura de Software', 'Subir el documento a la plataforma', CURRENT_DATE, '18:00', 'ALTA', false, 1),
    ('Comprar mercado', NULL, CURRENT_DATE, NULL, 'BAJA', true, 1),
    ('Estudiar para el parcial', 'Capítulos 3 y 4', CURRENT_DATE + 1, '20:00', 'MEDIA', false, 1);

INSERT INTO "Horario" ("dia", "horaInicio", "horaFin", "actividad", "usuarioId") VALUES
    ('LUNES', '08:00', '12:00', 'Clases', 1),
    ('LUNES', '14:00', '18:00', 'Trabajo', 1),
    ('MIERCOLES', '18:00', '20:00', 'Clase de Arquitectura de Software', 1);

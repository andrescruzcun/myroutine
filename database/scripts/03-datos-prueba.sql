-- Datos de demostración de MyRoutine.
-- Usuario: demo@myroutine.com / MyRoutine2026 (contraseña almacenada como hash bcrypt, costo 10).
-- Las fechas se calculan a partir de la fecha actual para que la demostración siempre tenga tareas del día.

BEGIN;

DELETE FROM usuarios WHERE correo = 'demo@myroutine.com';

WITH usuario AS (
    INSERT INTO usuarios (nombre, correo, contrasena, actualizado_en)
    VALUES ('Usuario Demo', 'demo@myroutine.com', '$2b$10$9sPHUkN/SiyCijxqh.AREu3ru/sC/8QOR/OImIfQCv4VG9Km942yW', NOW())
    RETURNING id
),
tareas_puntuales AS (
    INSERT INTO tareas (titulo, descripcion, fecha, hora, prioridad, completada, usuario_id, actualizado_en)
    SELECT t.titulo, t.descripcion, t.fecha, t.hora, t.prioridad::"Prioridad", t.completada, usuario.id, NOW()
    FROM usuario, (VALUES
        ('Entregar taller de Arquitectura', NULL, CURRENT_DATE, '18:00', 'ALTA', false),
        ('Comprar víveres', 'Frutas, verduras y café', CURRENT_DATE, NULL, 'MEDIA', true),
        ('Leer capítulo 4 de patrones', NULL, CURRENT_DATE + 1, '20:00', 'BAJA', false)
    ) AS t (titulo, descripcion, fecha, hora, prioridad, completada)
),
horarios AS (
    INSERT INTO horarios (dia, hora_inicio, hora_fin, actividad, usuario_id, actualizado_en)
    SELECT h.dia::"DiaSemana", h.inicio, h.fin, h.actividad, usuario.id, NOW()
    FROM usuario, (VALUES
        ('LUNES', '07:00', '09:00', 'Clase de Arquitectura de Software'),
        ('MIERCOLES', '07:00', '09:00', 'Clase de Arquitectura de Software'),
        ('VIERNES', '14:00', '16:00', 'Trabajo en el proyecto')
    ) AS h (dia, inicio, fin, actividad)
),
rutina AS (
    INSERT INTO rutinas (nombre, dias, usuario_id, actualizado_en)
    SELECT 'Rutina de la mañana',
           ARRAY['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES']::"DiaSemana"[],
           usuario.id, NOW()
    FROM usuario
    RETURNING id, usuario_id
)
INSERT INTO tareas (titulo, hora, prioridad, usuario_id, rutina_id, actualizado_en)
SELECT p.titulo, p.hora, p.prioridad::"Prioridad", rutina.usuario_id, rutina.id, NOW()
FROM rutina, (VALUES
    ('Hacer ejercicio', '06:00', 'MEDIA'),
    ('Revisar agenda del día', '06:45', 'ALTA')
) AS p (titulo, hora, prioridad);

COMMIT;

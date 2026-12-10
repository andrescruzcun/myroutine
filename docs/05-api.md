# 05 · API REST

> **Responsable:** Andres
> **Alimenta en el documento IEEE:** 2.3 Relación modular (contrato entre clientes y servidor) y 2.4 Explicación del código.

- **URL base (local):** `http://localhost:3000/api`
- **Formato:** JSON
- **Autenticación:** `Authorization: Bearer TOKEN_JWT` en todas las rutas salvo registro y login.

## Endpoints

| Método | Ruta | Descripción | Auth | Cuerpo (request) | Respuesta |
|---|---|---|---|---|---|
| POST | `/auth/registro` | Registrar usuario | No | `{ nombre, correo, contrasena }` | `201 { id, nombre, correo }` |
| POST | `/auth/login` | Iniciar sesión | No | `{ correo, contrasena }` | `200 { token }` |
| GET | `/usuarios/me` | Perfil del usuario autenticado | Sí | — | `200 { id, nombre, correo }` |
| GET | `/tareas` | Listar tareas (filtros: `?fecha=`, `?estado=`) | Sí | — | `200 [ Tarea ]` |
| POST | `/tareas` | Crear tarea | Sí | `{ titulo, descripcion?, fecha, hora?, prioridad }` | `201 Tarea` |
| GET | `/tareas/:id` | Ver tarea | Sí | — | `200 Tarea` |
| PUT | `/tareas/:id` | Editar tarea | Sí | `Tarea parcial` | `200 Tarea` |
| PATCH | `/tareas/:id/completar` | Marcar como completada | Sí | — | `200 Tarea` |
| DELETE | `/tareas/:id` | Eliminar tarea | Sí | — | `204` |
| GET | `/rutinas` | Listar rutinas | Sí | — | `200 [ Rutina ]` |
| POST | `/rutinas` | Crear rutina | Sí | `{ nombre, dias[], tareas[] }` | `201 Rutina` |
| PUT | `/rutinas/:id` | Editar rutina | Sí | `Rutina parcial` | `200 Rutina` |
| DELETE | `/rutinas/:id` | Eliminar rutina | Sí | — | `204` |
| GET | `/horarios` | Listar bloques de horario | Sí | — | `200 [ Horario ]` |
| POST | `/horarios` | Crear bloque | Sí | `{ dia, horaInicio, horaFin, actividad }` | `201 Horario` |
| DELETE | `/horarios/:id` | Eliminar bloque | Sí | — | `204` |

_Tabla preliminar: ajustarla cuando estén cerrados los requisitos y casos de uso._

## Códigos de error

| Código | Significado |
|---|---|
| 400 | Datos inválidos |
| 401 | Sin token o token inválido |
| 403 | El recurso pertenece a otro usuario |
| 404 | No encontrado |
| 500 | Error interno |

Formato de error: `{ "error": "mensaje" }`

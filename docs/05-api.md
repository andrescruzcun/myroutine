# 05 · API REST

Contrato entre el backend y los clientes web, de escritorio y móvil.

## 1. Convenciones

| Aspecto | Valor |
|---|---|
| URL base (local) | `http://localhost:3000/api` |
| URL base (producción) | Definida en [07-despliegue.md](07-despliegue.md) |
| Formato | JSON (`Content-Type: application/json`) |
| Autenticación | `Authorization: Bearer TOKEN_JWT` en todas las rutas excepto `/salud`, `/salud/vivo`, `/auth/registro` y `/auth/login` |
| Vigencia del token | Configurable con `JWT_EXPIRES_IN` (por defecto, 1 día) |
| Fechas | Texto `AAAA-MM-DD` |
| Horas | Texto `HH:mm` en formato de 24 horas |
| Días de la semana | `LUNES`, `MARTES`, `MIERCOLES`, `JUEVES`, `VIERNES`, `SABADO`, `DOMINGO` |
| Prioridades | `BAJA`, `MEDIA`, `ALTA` (por defecto `MEDIA`) |
| Zona horaria | La fecha actual se calcula en `America/Bogota` (configurable con `ZONA_HORARIA`) |

## 2. Endpoints

| Método | Ruta | Descripción | Auth | Cuerpo | Respuesta |
|---|---|---|---|---|---|
| GET | `/salud` | Estado del servicio y de la base de datos | No | — | `200` / `503` `Salud` |
| GET | `/salud/vivo` | Actividad del proceso, sin consultar la base de datos | No | — | `200 Vivo` |
| POST | `/auth/registro` | Registrar usuario | No | `{ nombre, correo, contrasena }` | `201 Usuario` |
| POST | `/auth/login` | Iniciar sesión | No | `{ correo, contrasena }` | `200 { token, usuario }` |
| GET | `/usuarios/me` | Perfil del usuario autenticado | Sí | — | `200 Usuario` |
| GET | `/tareas` | Listar tareas (`?fecha=`, `?estado=pendiente\|completada`) | Sí | — | `200 [Tarea]` |
| GET | `/tareas/progreso` | Progreso de una fecha (`?fecha=`, por defecto hoy) | Sí | — | `200 Progreso` |
| POST | `/tareas` | Crear tarea puntual | Sí | `{ titulo, fecha, descripcion?, hora?, prioridad? }` | `201 Tarea` |
| GET | `/tareas/:id` | Consultar tarea | Sí | — | `200 Tarea` |
| PUT | `/tareas/:id` | Editar datos de la tarea | Sí | Campos de la tarea (parcial) | `200 Tarea` |
| PATCH | `/tareas/:id/estado` | Marcar como completada o pendiente | Sí | `{ completada, fecha? }` | `200 Tarea` |
| DELETE | `/tareas/:id` | Eliminar tarea | Sí | — | `204` |
| GET | `/rutinas` | Listar rutinas con sus tareas | Sí | — | `200 [Rutina]` |
| POST | `/rutinas` | Crear rutina con sus tareas | Sí | `{ nombre, dias[], tareas[]? }` | `201 Rutina` |
| GET | `/rutinas/:id` | Consultar rutina | Sí | — | `200 Rutina` |
| PUT | `/rutinas/:id` | Editar nombre o días | Sí | `{ nombre?, dias? }` | `200 Rutina` |
| POST | `/rutinas/:id/tareas` | Agregar una tarea a la rutina | Sí | `{ titulo, descripcion?, hora?, prioridad? }` | `201 Rutina` |
| DELETE | `/rutinas/:id` | Eliminar rutina y sus tareas | Sí | — | `204` |
| GET | `/horarios` | Listar bloques de horario | Sí | — | `200 [Horario]` |
| POST | `/horarios` | Crear bloque | Sí | `{ dia, horaInicio, horaFin, actividad }` | `201 Horario` |
| PUT | `/horarios/:id` | Editar bloque | Sí | Campos del bloque (parcial) | `200 Horario` |
| DELETE | `/horarios/:id` | Eliminar bloque | Sí | — | `204` |

## 3. Recursos

### Usuario

```json
{ "id": 1, "nombre": "Usuario Demo", "correo": "demo@myroutine.com", "creadoEn": "2026-12-14T16:00:00.000Z" }
```

La contraseña nunca se incluye en las respuestas. En `POST /auth/login`, `usuario` contiene solo `id`, `nombre` y `correo`.

### Tarea

```json
{
  "id": 4,
  "titulo": "Hacer ejercicio",
  "descripcion": null,
  "fecha": "2026-12-14",
  "hora": "06:00",
  "prioridad": "MEDIA",
  "completada": false,
  "tipo": "RUTINA",
  "rutina": { "id": 1, "nombre": "Rutina de la mañana" }
}
```

| Campo | Descripción |
|---|---|
| `tipo` | `PUNTUAL`: tarea con fecha propia. `RUTINA`: tarea que pertenece a una rutina y se repite en sus días. |
| `fecha` | En tareas puntuales, su fecha. En tareas de rutina, la fecha consultada (`null` fuera de un listado por fecha). |
| `completada` | En tareas puntuales, su estado. En tareas de rutina, el cumplimiento en la fecha consultada. |
| `rutina` | Rutina a la que pertenece la tarea, o `null`. |

### Rutina

```json
{
  "id": 1,
  "nombre": "Rutina de la mañana",
  "dias": ["LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES"],
  "tareas": [{ "id": 4, "titulo": "Hacer ejercicio", "descripcion": null, "hora": "06:00", "prioridad": "MEDIA" }]
}
```

### Horario

```json
{ "id": 1, "dia": "LUNES", "horaInicio": "07:00", "horaFin": "09:00", "actividad": "Clase de Arquitectura de Software" }
```

### Progreso

```json
{ "fecha": "2026-12-14", "total": 4, "completadas": 1, "porcentaje": 25 }
```

### Salud

```json
{ "estado": "ok", "servicio": "myroutine-api", "baseDatos": "conectada", "fecha": "2026-12-14T16:00:00.000Z" }
```

Si la base de datos no responde, el estado es `degradado` y el código HTTP es `503`.

### Vivo

```json
{ "estado": "ok", "servicio": "myroutine-api", "fecha": "2026-12-14T16:00:00.000Z" }
```

`/salud/vivo` no consulta la base de datos. Lo utilizan el health check de Render y el monitor externo, de modo que las verificaciones frecuentes no mantienen activo el cómputo de Neon (ver [07-despliegue.md](07-despliegue.md), sección 7.1).

## 4. Reglas de negocio

### Tareas puntuales y tareas de rutina

- `POST /tareas` crea tareas puntuales; la fecha es obligatoria.
- Las tareas de una rutina se crean con la rutina (`POST /rutinas`) o con `POST /rutinas/:id/tareas`. No tienen fecha propia: se repiten en los días de la rutina.
- `GET /tareas?fecha=AAAA-MM-DD` devuelve las tareas puntuales de esa fecha y las tareas de las rutinas que se repiten ese día de la semana, ordenadas por hora.
- `GET /tareas` sin fecha devuelve todas las tareas puntuales. Las tareas de rutina se consultan con `GET /rutinas`.
- `PUT /tareas/:id` edita título, descripción, hora, prioridad y, en tareas puntuales, la fecha.

### Estado de cumplimiento

`PATCH /tareas/:id/estado` con `{ "completada": true }` marca la tarea como completada y con `{ "completada": false }` la devuelve a pendiente.

- **Tarea puntual:** el estado se guarda en la propia tarea.
- **Tarea de rutina:** el estado se registra por fecha en la tabla `cumplimientos`, de modo que completarla un lunes no la marca como completada el martes. La fecha se indica con `fecha`; si se omite, se usa la fecha actual. La fecha debe corresponder a uno de los días de la rutina.

### Progreso diario

`GET /tareas/progreso?fecha=AAAA-MM-DD` cuenta las tareas puntuales y de rutina de la fecha. El porcentaje es `completadas / total × 100`, redondeado al entero más cercano; si no hay tareas, es 0. Sin `fecha`, se usa la fecha actual.

### Horarios

La hora de fin debe ser posterior a la hora de inicio dentro del mismo día, tanto al crear como al editar un bloque.

### Recordatorios

La API no expone endpoints de recordatorios. Los clientes de escritorio y móvil emiten notificaciones locales 15 minutos antes de la hora de cada tarea pendiente obtenida con `GET /tareas?fecha=`. Las tareas sin hora no generan recordatorio.

### Cierre de sesión

La autenticación es sin estado: el cierre de sesión se realiza en el cliente eliminando el token almacenado. El token deja de ser válido al cumplirse su vigencia.

## 5. Errores

Todas las respuestas de error usan el formato:

```json
{ "error": "Datos inválidos", "detalles": [{ "campo": "hora", "mensaje": "Formato de hora HH:mm (00:00 a 23:59)" }] }
```

`detalles` solo aparece en errores de validación.

| Código | Significado |
|---|---|
| 400 | Datos inválidos o regla de negocio incumplida |
| 401 | Token ausente, inválido o expirado; credenciales incorrectas |
| 404 | Recurso inexistente o perteneciente a otro usuario |
| 409 | Correo ya registrado |
| 413 | Cuerpo de la petición mayor de 100 KB |
| 429 | Límite de solicitudes excedido (ver [07-despliegue.md](07-despliegue.md), sección 8) |
| 500 | Error interno |
| 503 | Base de datos no disponible (`/salud`) |

Por seguridad, un recurso de otro usuario responde `404` en lugar de `403`, para no revelar su existencia.

## 6. Ejemplos con curl

```bash
# Iniciar sesión y guardar el token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"demo@myroutine.com","contrasena":"MyRoutine2026"}' | jq -r .token)

# Tareas de hoy
curl -s "http://localhost:3000/api/tareas?fecha=$(date +%F)" -H "Authorization: Bearer $TOKEN"

# Crear una tarea
curl -s -X POST http://localhost:3000/api/tareas \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"titulo":"Preparar sustentación","fecha":"2026-12-20","hora":"10:00","prioridad":"ALTA"}'

# Marcar la tarea 4 como completada hoy
curl -s -X PATCH http://localhost:3000/api/tareas/4/estado \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"completada":true}'
```

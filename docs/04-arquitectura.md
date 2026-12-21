# 04 · Arquitectura

## 1. Modelo arquitectónico: 4+1 vistas

La arquitectura se describe con el modelo de 4+1 vistas de Kruchten, que permite presentar el sistema desde la perspectiva de cada interesado y validar las decisiones contra los casos de uso.

| Vista | Pregunta que responde | Diagrama |
|---|---|---|
| Lógica | ¿Qué entidades y responsabilidades tiene el sistema? | [Clases](diagramas/clases.md), [modelo entidad-relación](diagramas/modelo-er.md) |
| Desarrollo | ¿Cómo se organiza el código en módulos y paquetes? | [Componentes](diagramas/componentes.md), [paquetes](diagramas/paquetes.md) |
| Procesos | ¿Cómo interactúan los componentes en ejecución? | [Secuencia: inicio de sesión](diagramas/secuencia-login.md), [secuencia: crear tarea](diagramas/secuencia-crear-tarea.md) |
| Física | ¿Dónde se despliega cada parte? | [Despliegue](diagramas/despliegue.md) |
| Escenarios (+1) | ¿Qué casos de uso validan la arquitectura? | [Casos de uso](diagramas/casos-de-uso.md) |

## 2. Estilo arquitectónico: cliente-servidor por capas

### 2.1 Descripción

Tres clientes (web, escritorio y móvil) consumen un único backend mediante una API REST sobre HTTP/JSON. El backend se organiza en capas:

```
   Clientes (React · Electron · React Native)
                    │
                    │  HTTP/JSON (REST) + JWT
                    ▼
┌───────────────────────────────────────────┐
│ Presentación: routes + controllers        │
├───────────────────────────────────────────┤
│ Negocio: services                         │
├───────────────────────────────────────────┤
│ Acceso a datos: repositories (Prisma)     │
└───────────────────────────────────────────┘
                    │
                    ▼
               PostgreSQL
```

Regla de dependencia: cada capa solo conoce a la capa inmediatamente inferior.

### 2.2 Justificación frente a los requisitos

| Requisito | Cómo lo resuelve la arquitectura |
|---|---|
| RF-01, RF-02 Registro e inicio de sesión | Autenticación centralizada en el backend: el módulo `auth` cifra contraseñas y emite el JWT que usan los tres clientes. |
| RF-03 a RF-06 Tareas, rutinas, horarios y estado | La lógica de negocio vive una sola vez en `services`; los tres clientes consumen los mismos endpoints. |
| RF-07 Recordatorios | Notificaciones locales programadas por los clientes de escritorio y móvil a partir de la fecha y hora de cada tarea; el servidor no mantiene estado de recordatorios. |
| RF-08 Progreso diario | Cálculo en la capa de negocio (`TareaService`), expuesto en `GET /tareas/progreso`, con el mismo resultado en todos los clientes. |
| RNF-01 Portabilidad | La lógica reside en el servidor; los clientes solo presentan la información. |
| RNF-02 Seguridad | Contraseñas con bcrypt, validación del JWT (HS256) en un middleware común a todas las rutas protegidas y límites de solicitudes por IP en la autenticación. |
| RNF-03 Rendimiento | Una petición cliente-servidor por operación y consultas resueltas en la capa de datos. |
| RNF-05 Mantenibilidad | Separación en capas: cambiar la base de datos solo afecta a `repositories`. |
| RNF-06 Disponibilidad | Un único servicio sin estado, desplegable en un plan gratuito con reinicio automático. |

### 2.3 Ventajas

- Una sola fuente de verdad para los datos y las reglas de negocio.
- Los tres clientes se desarrollan de forma independiente sobre el mismo contrato de API.
- La separación en capas facilita las pruebas y el mantenimiento de cada parte.

### 2.4 Trade-offs (desventajas aceptadas)

- El servidor es un punto único de falla.
- Se requiere conexión para operar (sin modo offline en esta versión).
- Cada petición recorre varias capas, lo que añade algo de código intermedio frente a un acceso directo a la base de datos.

### 2.5 Alternativas consideradas y descartadas

| Alternativa | Motivo del descarte |
|---|---|
| Microservicios | Complejidad operativa excesiva para el tamaño del equipo y el plazo. |
| Monolito por cliente | Duplicaría la lógica en tres bases de código. |
| Backend como servicio (Firebase) | Dependencia de un proveedor externo y menor control sobre el modelo relacional. |

## 3. Estructura y relación modular

### 3.1 Módulos del backend

| Módulo | Responsabilidad | Depende de |
|---|---|---|
| auth | Registro, inicio de sesión, emisión y validación de JWT | usuarios |
| usuarios | Perfil del usuario | — |
| tareas | CRUD de tareas puntuales, cambio de estado (incluido el cumplimiento por fecha de las tareas de rutina) y cálculo del progreso diario | auth |
| rutinas | CRUD de rutinas y asociación de sus tareas | auth, tareas |
| horarios | CRUD de bloques de horario | auth |
| salud | Verificación del servicio y de la conexión a la base de datos | — |

### 3.2 Módulos de los clientes

| Módulo | Responsabilidad | Clientes |
|---|---|---|
| Servicio de API | Peticiones HTTP a la API y manejo del token JWT | Web, Escritorio, Móvil |
| Vistas | Pantallas de tareas, rutinas, horarios y progreso | Web, Escritorio, Móvil |
| Notificaciones | Programación de recordatorios locales 15 minutos antes de cada tarea | Escritorio, Móvil |

### 3.3 Diagramas

El [índice de diagramas](diagramas/README.md) reúne todos los diagramas de la documentación, organizados por vista del modelo 4+1.

## 4. Decisiones de arquitectura (ADR)

| # | Decisión | Motivo | Fecha |
|---|---|---|---|
| 1 | Monorepo con una carpeta por entorno | Un único repositorio para todo el sistema, con versiones coherentes entre entornos | 2026-12-09 |
| 2 | TypeScript/JavaScript en todo el stack | Un solo lenguaje para todo el equipo | 2026-12-09 |
| 3 | PostgreSQL + Prisma | Modelo relacional, migraciones versionadas | 2026-12-09 |
| 4 | Recordatorios como notificaciones locales de los clientes | Evita mantener un servicio de envío en el servidor y funciona aunque la API no esté activa | 2026-12-09 |
| 5 | Progreso diario calculado en el backend | Un único cálculo, idéntico en los tres clientes | 2026-12-09 |
| 6 | Rutinas como agrupación de tareas plantilla, sin generación automática de tareas | Modelo de datos simple; el backend incluye las tareas de la rutina entre las tareas de cada día configurado | 2026-12-09 |
| 7 | Cumplimiento de tareas de rutina registrado por fecha (entidad `Cumplimiento`) | Completar una tarea de rutina un día no debe afectar a los demás días en que se repite | 2026-12-14 |
| 8 | Cambio de estado reversible con `PATCH /tareas/:id/estado` | Permite devolver una tarea a pendiente y separa el cambio de estado de la edición de datos | 2026-12-14 |
| 9 | Recursos de otros usuarios responden 404 | No revela la existencia de datos ajenos (RNF-02) | 2026-12-14 |
| 10 | Validación de entrada con Zod en la capa de presentación | Rechaza datos inválidos antes de llegar a la lógica de negocio y unifica los mensajes de error | 2026-12-14 |
| 11 | `bcryptjs` en lugar de `bcrypt` nativo | Implementación en JavaScript puro, sin compilación nativa en Windows, compatible con los hashes de bcrypt | 2026-12-14 |
| 12 | Despliegue de la API en Render y de PostgreSQL en Neon | Planes gratuitos sin tarjeta; la base de datos de Neon no expira (ver [07-despliegue.md](07-despliegue.md)) | 2026-12-14 |
| 13 | Verificación periódica de `/api/salud/vivo` cada 10 minutos | Mantiene activo el servicio gratuito de Render, detecta caídas y registra la disponibilidad (RNF-06) | 2026-12-14 |
| 14 | Verificación de actividad (`/api/salud/vivo`) separada de la verificación de la base de datos (`/api/salud`) | Las verificaciones frecuentes de Render y del monitor no mantienen activo el cómputo de Neon, que tiene un límite mensual de horas | 2026-12-14 |
| 15 | Límites de solicitudes por IP con contadores en memoria | Mitiga ataques de fuerza bruta sobre el inicio de sesión sin infraestructura adicional; válido mientras la API se ejecute en una sola instancia | 2026-12-20 |

## 5. Organización del código

Cada módulo del backend sigue el mismo recorrido de una petición:

1. `routes/` define el endpoint y encadena los middlewares de autenticación y validación.
2. `middlewares/` verifica el JWT (`autenticacion.ts`) y valida la entrada con los esquemas de `schemas/` (`validar.ts`).
3. `controllers/` toma los datos ya validados y delega en el servicio.
4. `services/` aplica las reglas de negocio.
5. `repositories/` ejecuta las consultas a PostgreSQL mediante Prisma.
6. Cualquier error se traduce en `middlewares/manejoErrores.ts` a una respuesta JSON uniforme.

Ninguna capa de negocio depende de detalles de HTTP, y ninguna capa superior accede directamente a la base de datos.

### 5.1 Ejemplo: cambio de estado de una tarea

```ts
// routes/tarea.routes.ts — presentación
tareaRoutes.patch('/:id/estado', validar(idParamSchema, 'params'), validar(cambiarEstadoSchema), tareaController.cambiarEstado);

// services/tarea.service.ts — negocio
if (!tarea.rutina) {
  return aRespuesta(await tareaRepository.actualizar(id, { completada: datos.completada }));
}
const fechaTexto = datos.fecha ?? fechaActual();
if (!tarea.rutina.dias.includes(diaSemana(fechaTexto))) {
  throw HttpError.solicitudInvalida(`La rutina "${tarea.rutina.nombre}" no se repite el ${fechaTexto}`);
}

// repositories/tarea.repository.ts — acceso a datos
registrarCumplimiento(tareaId: number, fecha: Date) {
  return prisma.cumplimiento.upsert({
    where: { tareaId_fecha: { tareaId, fecha } },
    create: { tareaId, fecha },
    update: {},
  });
}
```

Código completo: [`backend/src`](../backend/src).

## 6. Pruebas

Las pruebas de integración ([`backend/tests/api.test.ts`](../backend/tests/api.test.ts)) ejercitan la API completa contra PostgreSQL: autenticación, validación de datos, tareas puntuales, cumplimiento por fecha en rutinas, progreso diario, horarios y aislamiento entre usuarios. Se ejecutan con `npm test` (ver [06-guia-desarrollo.md](06-guia-desarrollo.md)).

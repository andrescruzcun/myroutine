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
| RNF-02 Seguridad | Contraseñas con bcrypt y validación del JWT en un middleware común a todas las rutas protegidas. |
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
| tareas | CRUD de tareas, cambio de estado y cálculo del progreso diario | auth |
| rutinas | CRUD de rutinas y asociación de sus tareas | auth, tareas |
| horarios | Bloques de horario | auth |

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
| 6 | Rutinas como agrupación de tareas, sin generación automática | Modelo de datos simple; el cliente presenta las tareas de la rutina en los días indicados | 2026-12-09 |

## 5. Organización del código

Cada módulo del backend sigue el mismo recorrido de una petición:

1. `routes/` recibe la petición HTTP y la dirige al controlador correspondiente.
2. `controllers/` extrae los datos de la petición y delega en el servicio.
3. `services/` aplica las reglas de negocio y validaciones.
4. `repositories/` ejecuta las consultas a PostgreSQL mediante Prisma.

La autenticación se resuelve en `middlewares/` antes de llegar al controlador, de modo que ninguna capa de negocio depende de detalles de HTTP.

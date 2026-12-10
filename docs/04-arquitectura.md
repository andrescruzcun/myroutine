# 04 · Arquitectura

> **Responsable:** Andres
> **Alimenta en el documento IEEE:** 2.1 Modelo arquitectónico, 2.2 Tipo/estilo de arquitectura, 2.3 Estructura y relación modular.

## 1. Modelo arquitectónico: 4+1 vistas

_Justificar por qué se usa 4+1 (o C4) frente a los requisitos funcionales y no funcionales de `01-requisitos.md`._

| Vista | Pregunta que responde | Diagrama |
|---|---|---|
| Lógica | ¿Qué entidades y responsabilidades tiene el sistema? | Diagrama de clases / modelo de dominio |
| Desarrollo | ¿Cómo se organiza el código en módulos y paquetes? | Diagrama de paquetes / componentes |
| Procesos | ¿Cómo interactúan los componentes en ejecución? | Diagramas de secuencia |
| Física | ¿Dónde se despliega cada parte? | Diagrama de despliegue |
| Escenarios (+1) | ¿Qué casos de uso validan la arquitectura? | Casos de uso (`03-casos-de-uso.md`) |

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
| RNF-01 Portabilidad (3 entornos) | La lógica vive en el servidor; los clientes solo presentan. |
| RNF-02 Seguridad | Autenticación JWT centralizada en un middleware del backend. |
| RNF-05 Mantenibilidad | Separación en capas: cambiar la BD solo afecta a `repositories`. |
| _…_ | |

### 2.3 Ventajas

- _Una sola fuente de verdad para los datos y las reglas de negocio._
- _…_

### 2.4 Trade-offs (desventajas aceptadas)

- _El servidor es un punto único de falla._
- _Requiere conexión para operar (sin modo offline en esta versión)._
- _…_

### 2.5 Alternativas consideradas y descartadas

| Alternativa | Motivo del descarte |
|---|---|
| Microservicios | Complejidad operativa excesiva para el tamaño del equipo y el plazo. |
| Monolito por cliente | Duplicaría la lógica en tres bases de código. |
| _…_ | |

## 3. Estructura y relación modular

### 3.1 Módulos del backend

| Módulo | Responsabilidad | Depende de |
|---|---|---|
| auth | Registro, login, emisión y validación de JWT | usuarios |
| usuarios | Perfil del usuario | — |
| tareas | CRUD de tareas | auth |
| rutinas | CRUD de rutinas y sus tareas | auth, tareas |
| horarios | Bloques de horario | auth |

### 3.2 Diagramas

- Componentes: `diagramas/componentes.png`
- Paquetes: `diagramas/paquetes.png`
- Despliegue: `diagramas/despliegue.png`
- Secuencia (login y crear tarea): `diagramas/secuencia-*.png`

## 4. Decisiones de arquitectura (ADR)

| # | Decisión | Motivo | Fecha |
|---|---|---|---|
| 1 | Monorepo con una carpeta por entorno | Facilita la entrega y la revisión del docente | 2026-12-09 |
| 2 | TypeScript/JavaScript en todo el stack | Un solo lenguaje para todo el equipo | 2026-12-09 |
| 3 | PostgreSQL + Prisma | Modelo relacional, migraciones versionadas | 2026-12-09 |

## 5. Explicación del código (insumo para 2.4)

_Al final, elegir 3–4 fragmentos representativos (una ruta, un servicio, un repositorio, una pantalla) con su enlace al archivo en GitHub._

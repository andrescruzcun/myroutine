# 01 · Requisitos

> **Responsable:** Juan
> **Alimenta en el documento IEEE:** 1.4 Contextualización (condiciones técnicas) y 2.1 Modelo arquitectónico (justificación frente a requisitos).

## 1. Alcance del sistema

_Describe en un párrafo qué hace MyRoutine y qué queda fuera del alcance._

## 2. Requisitos funcionales (RF)

Cada requisito debe ser verificable. Usa el formato "El sistema debe…".

| ID | Nombre | Descripción | Prioridad (Alta/Media/Baja) | Entorno (Web/Escritorio/Móvil/Todos) |
|---|---|---|---|---|
| RF-01 | Registro de usuario | El sistema debe permitir que un usuario se registre con nombre, correo y contraseña. | Alta | Todos |
| RF-02 | Inicio de sesión | El sistema debe permitir iniciar sesión con correo y contraseña. | Alta | Todos |
| RF-03 | Gestión de tareas | El sistema debe permitir crear, consultar, editar y eliminar tareas. | Alta | Todos |
| RF-04 | Gestión de rutinas | _…_ | | |
| RF-05 | Gestión de horarios | _…_ | | |
| RF-06 | Marcar tarea completada | _…_ | | |
| RF-07 | Recordatorios / notificaciones | _…_ | | |
| RF-08 | Resumen o progreso diario | _…_ | | |

_Los RF-01 a RF-03 son ejemplos de redacción; ajústalos y completa la tabla._

## 3. Requisitos no funcionales (RNF)

Agrúpalos por atributo de calidad. Cada uno debe tener una métrica o criterio medible.

| ID | Atributo de calidad | Descripción | Métrica / criterio de aceptación |
|---|---|---|---|
| RNF-01 | Portabilidad | El sistema debe funcionar en web, escritorio (Windows) y móvil (Android). | Los tres clientes consumen la misma API. |
| RNF-02 | Seguridad | Las contraseñas deben almacenarse cifradas y las peticiones autenticadas con token. | Hash bcrypt; JWT en cada petición protegida. |
| RNF-03 | Rendimiento | _…_ | Ej.: respuesta de la API menor a 500 ms en el 95 % de las peticiones. |
| RNF-04 | Usabilidad | _…_ | |
| RNF-05 | Mantenibilidad | _…_ | |
| RNF-06 | Disponibilidad | _…_ | |

## 4. Restricciones

- Fecha de entrega: 3 de enero de 2027.
- Tecnologías: Node.js, Express, PostgreSQL, React, Electron, React Native.
- _Otras restricciones (equipo, tiempo, costo cero, etc.)._

## 5. Supuestos

- _Ej.: el usuario tiene conexión a internet para sincronizar._

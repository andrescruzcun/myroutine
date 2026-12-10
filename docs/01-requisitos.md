# 01 · Requisitos

## 1. Alcance del sistema

MyRoutine es una aplicación multiplataforma (web, escritorio y móvil) que permite a una persona organizar su día a día mediante tareas, rutinas recurrentes y bloques de horario. Toda la información se almacena en un servidor central, de modo que el usuario encuentra los mismos datos en cualquier entorno. Quedan fuera del alcance de esta versión el trabajo colaborativo entre usuarios, el modo sin conexión y la integración con calendarios externos.

## 2. Requisitos funcionales (RF)

| ID | Nombre | Descripción | Prioridad | Entorno |
|---|---|---|---|---|
| RF-01 | Registro de usuario | El sistema debe permitir que un usuario se registre con nombre, correo y contraseña. | Alta | Todos |
| RF-02 | Inicio de sesión | El sistema debe permitir iniciar sesión con correo y contraseña. | Alta | Todos |
| RF-03 | Gestión de tareas | El sistema debe permitir crear, consultar, editar y eliminar tareas con título, descripción opcional, fecha, hora opcional y prioridad (baja, media o alta). | Alta | Todos |
| RF-04 | Gestión de rutinas | El sistema debe permitir crear, consultar, editar y eliminar rutinas que agrupan un conjunto de tareas y los días de la semana en que se repiten; en esos días el cliente muestra las tareas de la rutina. | Alta | Todos |
| RF-05 | Gestión de horarios | El sistema debe permitir registrar, consultar y eliminar bloques de horario con día, hora de inicio, hora de fin y actividad. | Media | Todos |
| RF-06 | Marcar tarea completada | El sistema debe permitir marcar una tarea como completada y reflejar el cambio en todos los entornos. | Alta | Todos |
| RF-07 | Recordatorios | El cliente de escritorio y el cliente móvil deben generar una notificación local 15 minutos antes de la fecha y hora de cada tarea pendiente. | Media | Escritorio, Móvil |
| RF-08 | Progreso diario | El sistema debe calcular y mostrar el total de tareas del día, las completadas y el porcentaje de avance. | Baja | Todos |

## 3. Requisitos no funcionales (RNF)

| ID | Atributo de calidad | Descripción | Criterio de aceptación |
|---|---|---|---|
| RNF-01 | Portabilidad | El sistema debe funcionar en web, escritorio (Windows) y móvil (Android). | Los tres clientes consumen la misma API REST. |
| RNF-02 | Seguridad | Las contraseñas se almacenan cifradas y las peticiones protegidas se autentican con token. | Hash bcrypt; JWT con expiración en cada petición protegida. |
| RNF-03 | Rendimiento | La API responde de forma ágil en condiciones normales de uso. | Tiempo de respuesta menor a 500 ms en el 95 % de las peticiones. |
| RNF-04 | Usabilidad | Las operaciones frecuentes se realizan con pocas interacciones. | Crear una tarea requiere como máximo 3 pasos desde la pantalla principal. |
| RNF-05 | Mantenibilidad | El código se organiza en capas con responsabilidades separadas. | Cambiar el motor de base de datos solo afecta la capa de acceso a datos. |
| RNF-06 | Disponibilidad | El servicio permanece accesible durante el periodo de evaluación y la demostración, desplegado en un plan gratuito de hosting. | El endpoint `/api/salud` responde durante todo el periodo de evaluación; el servicio se reinicia automáticamente ante fallos. |

## 4. Restricciones

- Fecha de entrega: 3 de enero de 2027.
- Tecnologías: Node.js, Express, PostgreSQL, React, Electron y React Native.
- Uso exclusivo de herramientas y servicios gratuitos.

## 5. Supuestos

- El usuario cuenta con conexión a internet para sincronizar su información entre entornos.
- Cada cuenta es de uso personal: un usuario solo accede a sus propios datos.

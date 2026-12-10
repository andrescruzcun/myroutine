# 02 · Actores

## 1. Usuarios objetivo

MyRoutine está dirigida a estudiantes y trabajadores que necesitan organizar sus actividades diarias y mantener hábitos recurrentes. Se trata de usuarios con conocimientos básicos de tecnología, familiarizados con aplicaciones web y móviles, que alternan entre el computador y el teléfono a lo largo del día.

## 2. Actores del sistema

| Actor | Tipo | Descripción | Entornos |
|---|---|---|---|
| Visitante | Humano | Persona no registrada; solo puede registrarse o iniciar sesión. | Todos |
| Usuario registrado | Humano | Gestiona sus tareas, rutinas y horarios, y consulta su progreso diario. | Todos |
| Servicio de notificaciones | Sistema | Servicio del dispositivo que muestra los recordatorios de tareas próximas. | Escritorio, Móvil |

## 3. Roles y permisos

| Funcionalidad | Visitante | Usuario registrado |
|---|---|---|
| Registrarse | ✔ | |
| Iniciar sesión | ✔ | |
| Gestionar tareas propias | | ✔ |
| Gestionar rutinas propias | | ✔ |
| Gestionar horarios propios | | ✔ |
| Consultar progreso diario | | ✔ |
| Recibir recordatorios | | ✔ |

## 4. Contexto operativo

- **Web:** acceso desde cualquier navegador, por ejemplo en equipos de la universidad o del trabajo, sin instalación.
- **Escritorio:** uso en el computador personal (Windows) durante la jornada, con recordatorios del sistema operativo.
- **Móvil:** consulta rápida de pendientes y marcado de tareas completadas durante el día, con notificaciones en el teléfono.

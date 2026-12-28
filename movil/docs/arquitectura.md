# Arquitectura del cliente móvil

## 1. Modelo y estilo

El sistema se documenta con el modelo de 4+1 vistas y sigue el estilo **cliente-servidor por capas** (ver [docs/04-arquitectura.md](../../docs/04-arquitectura.md)). El móvil es un cliente que solo presenta información: las reglas de negocio viven en el backend. Internamente se organiza en capas, con estado de sesión compartido mediante React Context.

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Presentación | `pantallas/`, `componentes/`, `navegacion/`, `tema/` | Interfaz, formularios y navegación |
| Estado | `auth/`, `hooks/` | Sesión y carga de datos (carga, error, recarga) |
| Acceso a la API | `api/` | Cliente HTTP único y funciones por recurso |
| Soporte | `config/`, `tipos/`, `utils/`, `notificaciones/` | Configuración, modelos, fechas, validación, recordatorios |

La validación del cliente replica reglas básicas para dar respuesta inmediata; la validación definitiva es la del backend.

## 2. Estructura de carpetas

```
movil/
├── App.tsx            Composición de proveedores
├── app.json, eas.json Configuración de Expo y del APK
├── src/
│   ├── api/           cliente.ts, servicios.ts
│   ├── auth/          AuthContext.tsx
│   ├── componentes/   ui.tsx, TarjetaTarea.tsx
│   ├── config/        env.ts
│   ├── hooks/         useRecurso.ts
│   ├── navegacion/    Navegador.tsx, tipos.ts
│   ├── notificaciones/ recordatorios.ts
│   ├── pantallas/     Acceso, Inicio, Tareas, Rutinas, Horarios, Perfil
│   ├── tema/          tema.ts
│   ├── tipos/         modelos.ts
│   └── utils/         fechas.ts, validacion.ts
└── tests/             logica.test.ts
```

## 3. Diagrama de componentes

```mermaid
flowchart TB
  subgraph Movil["Aplicación móvil (React Native + Expo)"]
    NAV[Navegación] --> PAN[Pantallas y componentes]
    PAN --> EST[Sesión y useRecurso]
    PAN --> API[Servicios de API]
    EST --> API
    API --> HTTP[Cliente HTTP]
    EST --> SEG[(SecureStore)]
    PAN --> REC[Recordatorios]
    REC --> API
  end
  HTTP -- "HTTPS / JSON + JWT" --> BACK[API REST: Express]
  BACK --> BD[(PostgreSQL)]
```

## 4. Comunicación con el backend

Todas las peticiones pasan por `solicitar()`, que agrega `Authorization: Bearer`, limita la espera a 75 s (arranque en frío de Render), traduce los errores `{ error, detalles }` y cierra la sesión ante un `401` de una petición autenticada.

| Función | Endpoints |
|---|---|
| Autenticación y perfil | `POST /auth/registro`, `POST /auth/login`, `GET /usuarios/me` |
| Tareas | `GET /tareas`, `GET /tareas/progreso`, `POST /tareas`, `PUT /tareas/:id`, `PATCH /tareas/:id/estado`, `DELETE /tareas/:id` |
| Rutinas | `GET /rutinas`, `POST /rutinas`, `PUT /rutinas/:id`, `POST /rutinas/:id/tareas`, `DELETE /rutinas/:id` |
| Horarios | `GET /horarios`, `POST /horarios`, `PUT /horarios/:id`, `DELETE /horarios/:id` |

## 5. Secuencia de autenticación

```mermaid
sequenceDiagram
  actor U as Usuario
  participant A as App móvil
  participant S as SecureStore
  participant B as API
  U->>A: correo y contraseña
  A->>B: POST /auth/login
  alt credenciales válidas
    B-->>A: 200 token y usuario
    A->>S: guardar token
    A-->>U: pantalla de inicio
  else credenciales inválidas
    B-->>A: 401 error
    A-->>U: mensaje de error
  end
  Note over A,B: Al reabrir la app
  A->>S: leer token
  A->>B: GET /usuarios/me
  alt token vigente
    B-->>A: 200 usuario
  else token vencido
    B-->>A: 401
    A->>S: borrar token
    A-->>U: volver a iniciar sesión
  end
```

Sin conexión al reabrir, se conserva el token y se ofrece reintentar. Cerrar sesión borra el token y cancela los recordatorios.

## 6. Flujo de tareas y horarios

```mermaid
sequenceDiagram
  participant P as Pantalla
  participant R as useRecurso
  participant B as API
  P->>R: la pantalla recibe el foco
  R->>B: GET /tareas?fecha= o GET /horarios
  alt respuesta correcta
    B-->>R: 200 lista
    R-->>P: mostrar datos
  else error
    B-->>R: error o sin respuesta
    R-->>P: mensaje y botón Reintentar
  end
  P->>B: PATCH /tareas/:id/estado
  B-->>P: 200 tarea
  P->>R: recargar
```

Las tareas de rutina registran su cumplimiento por fecha; por eso la app envía `fecha` al cambiar su estado.

## 7. Decisiones de seguridad

- Token en `expo-secure-store` (cifrado con Android Keystore); la contraseña no se almacena.
- Las pantallas privadas solo se registran en el navegador cuando hay sesión.
- `allowBackup: false` en Android.
- El APK usa HTTPS y no incluye secretos: la URL de la API es pública.

# Diagrama de secuencia: inicio de sesión

Vista de procesos del modelo 4+1. Describe el recorrido de la petición `POST /api/auth/login` (CU-02) a través de las capas del backend, incluido el flujo de credenciales inválidas.

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitante
    participant C as Cliente
    participant R as authRoutes
    participant CT as AuthController
    participant S as AuthService
    participant RP as UsuarioRepository
    participant DB as PostgreSQL

    V->>C: Ingresa correo y contraseña
    C->>R: POST /api/auth/login { correo, contrasena }
    R->>CT: login(req, res)
    CT->>S: iniciarSesion(correo, contrasena)
    S->>RP: buscarPorCorreo(correo)
    RP->>DB: SELECT * FROM "Usuario" WHERE correo = $1
    DB-->>RP: Registro del usuario
    RP-->>S: Usuario

    alt Credenciales válidas
        S->>S: bcrypt.compare(contrasena, hash)
        S->>S: jwt.sign({ id }, JWT_SECRET)
        S-->>CT: token
        CT-->>C: 200 OK { token }
        C->>C: Almacena el token
        C-->>V: Muestra las tareas del día
    else Usuario inexistente o contraseña incorrecta
        S-->>CT: Error de autenticación
        CT-->>C: 401 Unauthorized { error }
        C-->>V: Muestra mensaje de error
    end
```

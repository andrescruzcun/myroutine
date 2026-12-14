# Diagrama de secuencia: inicio de sesión

Vista de procesos del modelo 4+1. Describe el recorrido de la petición `POST /api/auth/login` (CU-02) a través de las capas del backend, incluido el flujo de credenciales inválidas.

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitante
    participant C as Cliente
    participant VA as validar(loginSchema)
    participant CT as authController
    participant S as authService
    participant RP as usuarioRepository
    participant DB as PostgreSQL

    V->>C: Ingresa correo y contraseña
    C->>VA: POST /api/auth/login { correo, contrasena }

    alt Formato inválido
        VA-->>C: 400 { error, detalles }
        C-->>V: Muestra los mensajes de validación
    else Formato válido
        VA->>CT: res.locals.body
        CT->>S: iniciarSesion(datos)
        S->>RP: buscarPorCorreo(correo)
        RP->>DB: SELECT ... FROM usuarios WHERE correo = $1
        DB-->>RP: Registro o vacío
        RP-->>S: Usuario o null
        S->>S: bcrypt.compare(contrasena, hash)

        alt Credenciales válidas
            S->>S: jwt.sign({ sub: id }, JWT_SECRET, expiresIn)
            S-->>CT: { token, usuario }
            CT-->>C: 200 { token, usuario }
            C->>C: Almacena el token
            C-->>V: Muestra las tareas del día
        else Usuario inexistente o contraseña incorrecta
            S-->>CT: HttpError 401
            CT-->>C: 401 { error: "Correo o contraseña incorrectos" }
            C-->>V: Muestra el mensaje de error
        end
    end
```

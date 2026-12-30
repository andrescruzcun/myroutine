# Diagrama de secuencia: inicio de sesión

Vista de procesos del modelo 4+1. Describe el recorrido de la petición `POST /api/auth/login` (CU-02) a través de las capas del backend, incluidos el límite de intentos fallidos y el flujo de credenciales inválidas.

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitante
    participant C as Cliente
    participant L as limiteInicioSesion
    participant VA as validar(loginSchema)
    participant CT as authController
    participant S as authService
    participant RP as usuarioRepository
    participant DB as PostgreSQL

    V->>C: Ingresa correo y contraseña
    C->>L: POST /api/auth/login { correo, contrasena }

    break 10 intentos fallidos previos en 15 minutos desde la IP
        L-->>C: 429 { error }
        C-->>V: Muestra el mensaje de error
    end

    L->>VA: Continúa la petición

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
        Note right of S: Si el correo no existe, se compara<br/>con un hash de referencia

        alt Credenciales válidas
            S->>S: jwt.sign({ sub: id }, JWT_SECRET, expiresIn)
            S-->>CT: { token, usuario }
            CT-->>C: 200 { token, usuario }
            C->>C: Almacena el token
            Note over C: Web y escritorio: en memoria<br/>Móvil: SecureStore
            C-->>V: Muestra las tareas del día
        else Usuario inexistente o contraseña incorrecta
            S-->>CT: HttpError 401
            CT-->>C: 401 { error: "Correo o contraseña incorrectos" }
            C-->>V: Muestra el mensaje de error
        end
    end
```

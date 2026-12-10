# 03 · Casos de uso

Las relaciones entre actores y casos de uso se representan en el [diagrama de casos de uso](diagramas/casos-de-uso.md).

## 1. Lista de casos de uso

| ID | Nombre | Actor principal | Requisitos relacionados |
|---|---|---|---|
| CU-01 | Registrarse | Visitante | RF-01 |
| CU-02 | Iniciar sesión | Visitante | RF-02 |
| CU-03 | Crear tarea | Usuario registrado | RF-03 |
| CU-04 | Editar o eliminar tarea | Usuario registrado | RF-03 |
| CU-05 | Marcar tarea completada | Usuario registrado | RF-06 |
| CU-06 | Gestionar rutina | Usuario registrado | RF-04 |
| CU-07 | Gestionar horario | Usuario registrado | RF-05 |
| CU-08 | Recibir recordatorio | Servicio de notificaciones | RF-07 |
| CU-09 | Consultar progreso diario | Usuario registrado | RF-08 |

## 2. Especificación de casos de uso

### CU-01 · Registrarse

| Campo | Detalle |
|---|---|
| Actor principal | Visitante |
| Precondiciones | El visitante no tiene una cuenta con el correo indicado. |
| Postcondiciones | La cuenta queda creada y el usuario puede iniciar sesión. |
| Requisitos | RF-01 |

**Flujo principal**
1. El visitante selecciona "Crear cuenta".
2. El sistema muestra el formulario (nombre, correo y contraseña).
3. El visitante completa los datos y confirma.
4. El sistema valida los datos, cifra la contraseña y crea la cuenta.
5. El sistema confirma el registro.

**Flujos alternos**
- 4a. El correo ya está registrado: el sistema informa el error y vuelve al paso 3.

### CU-02 · Iniciar sesión

| Campo | Detalle |
|---|---|
| Actor principal | Visitante |
| Precondiciones | El visitante tiene una cuenta registrada. |
| Postcondiciones | El cliente obtiene un token JWT válido y muestra la pantalla principal. |
| Requisitos | RF-02 |

**Flujo principal**
1. El visitante ingresa su correo y contraseña.
2. El sistema verifica las credenciales.
3. El sistema emite un token JWT.
4. El cliente almacena el token y muestra las tareas del día.

**Flujos alternos**
- 2a. Credenciales incorrectas: el sistema muestra un mensaje de error y vuelve al paso 1.

### CU-03 · Crear tarea

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión. |
| Postcondiciones | La tarea queda guardada y visible en los tres entornos. |
| Requisitos | RF-03 |

**Flujo principal**
1. El usuario selecciona "Nueva tarea".
2. El sistema muestra el formulario (título, descripción, fecha, hora y prioridad).
3. El usuario completa los datos y confirma.
4. El sistema valida los datos y guarda la tarea.
5. El sistema muestra la tarea en la lista.

**Flujos alternos**
- 4a. Faltan datos obligatorios: el sistema muestra un mensaje y vuelve al paso 3.

**Excepciones**
- E1. Sin conexión con el servidor: el sistema informa que no se pudo guardar la tarea.

### CU-05 · Marcar tarea completada

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión y tiene al menos una tarea pendiente. |
| Postcondiciones | La tarea queda marcada como completada y el progreso diario se actualiza. |
| Requisitos | RF-06, RF-08 |

**Flujo principal**
1. El usuario selecciona una tarea pendiente y la marca como completada.
2. El sistema actualiza el estado de la tarea.
3. El sistema recalcula y muestra el progreso diario.

### CU-06 · Gestionar rutina

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión. |
| Postcondiciones | La rutina queda creada, modificada o eliminada. |
| Requisitos | RF-04 |

**Flujo principal**
1. El usuario abre la sección "Rutinas" y selecciona "Nueva rutina".
2. El usuario indica el nombre, los días de la semana y las tareas que la componen.
3. El sistema valida y guarda la rutina.
4. El sistema genera las tareas correspondientes en los días indicados.

**Flujos alternos**
- 1a. El usuario selecciona una rutina existente para editarla o eliminarla.

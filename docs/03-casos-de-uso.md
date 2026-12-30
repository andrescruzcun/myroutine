# 03 · Casos de uso

Las relaciones entre actores y casos de uso se representan en el [diagrama de casos de uso](diagramas/casos-de-uso.md).

## 1. Lista de casos de uso

| ID | Nombre | Actor principal | Requisitos relacionados |
|---|---|---|---|
| CU-01 | Registrarse | Visitante | RF-01 |
| CU-02 | Iniciar y cerrar sesión | Visitante | RF-02 |
| CU-03 | Crear tarea | Usuario registrado | RF-03 |
| CU-04 | Editar o eliminar tarea | Usuario registrado | RF-03 |
| CU-05 | Cambiar estado de una tarea | Usuario registrado | RF-06 |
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
1. El visitante selecciona la opción de crear una cuenta.
2. El sistema muestra el formulario (nombre, correo y contraseña).
3. El visitante completa los datos y confirma.
4. El sistema valida los datos, cifra la contraseña y crea la cuenta.
5. El sistema confirma el registro.

**Flujos alternos**
- 4a. El correo ya está registrado: el sistema informa el error y vuelve al paso 3.

### CU-02 · Iniciar y cerrar sesión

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
- 4a. Cierre de sesión: el usuario selecciona "Cerrar sesión"; el cliente elimina el token almacenado y muestra la pantalla de inicio de sesión.
- 4b. Token expirado: la API responde 401. El cliente móvil elimina el token y solicita iniciar sesión de nuevo; los clientes web y de escritorio muestran un mensaje de error y el usuario cierra la sesión para volver a ingresar.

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
- 4a. Faltan datos obligatorios (título o fecha): el sistema muestra un mensaje y vuelve al paso 3.

**Excepciones**
- E1. Sin conexión con el servidor: el sistema informa que no se pudo guardar la tarea.

### CU-04 · Editar o eliminar tarea

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión y la tarea le pertenece. |
| Postcondiciones | La tarea queda modificada o eliminada en los tres entornos. |
| Requisitos | RF-03 |

**Flujo principal**
1. El usuario selecciona una tarea de la lista.
2. El sistema muestra los datos de la tarea.
3. El usuario modifica los datos y confirma.
4. El sistema valida los datos y guarda los cambios.

**Flujos alternos**
- 3a. El usuario selecciona "Eliminar": el sistema solicita confirmación y elimina la tarea.
- 4a. Datos inválidos: el sistema muestra un mensaje y vuelve al paso 3.

**Excepciones**
- E1. La tarea pertenece a otro usuario: el sistema rechaza la operación.

### CU-05 · Cambiar estado de una tarea

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión y la tarea le pertenece. |
| Postcondiciones | La tarea queda completada o pendiente en los tres entornos. En tareas de rutina, el estado aplica solo a la fecha indicada. |
| Requisitos | RF-06 |

**Flujo principal**
1. El usuario selecciona una tarea pendiente y la marca como completada.
2. El sistema actualiza el estado de la tarea.
3. El cliente muestra la tarea como completada.

**Flujos alternos**
- 1a. El usuario desmarca una tarea completada: el sistema la devuelve a pendiente.
- 2a. La tarea pertenece a una rutina: el sistema registra el cumplimiento únicamente para la fecha indicada; los demás días de la rutina conservan su propio estado.
- 2b. La fecha indicada no corresponde a un día de la rutina: el sistema rechaza la operación.

### CU-06 · Gestionar rutina

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión. |
| Postcondiciones | La rutina queda creada, modificada o eliminada. |
| Requisitos | RF-04 |

**Flujo principal**
1. El usuario abre la sección "Rutinas" y selecciona "Nueva rutina".
2. El usuario indica el nombre y los días de la semana, y el sistema valida y guarda la rutina.
3. El usuario agrega a la rutina las tareas que la componen (título, descripción, hora y prioridad) y el sistema las guarda asociadas a ella.
4. En los días indicados, el sistema incluye las tareas de la rutina entre las tareas del día, cada una con su estado de cumplimiento para esa fecha.

**Flujos alternos**
- 1a. El usuario selecciona una rutina existente para editarla o eliminarla. Al eliminarla se eliminan también sus tareas.
- 3a. El usuario selecciona una tarea de la rutina para editarla o eliminarla; el cambio aplica a todos los días de la rutina.

### CU-07 · Gestionar horario

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión. |
| Postcondiciones | El bloque de horario queda registrado, modificado o eliminado. |
| Requisitos | RF-05 |

**Flujo principal**
1. El usuario abre la sección de horarios y selecciona la opción de nuevo bloque.
2. El usuario indica el día, la hora de inicio, la hora de fin y la actividad.
3. El sistema valida que la hora de fin sea posterior a la de inicio y guarda el bloque.
4. El cliente muestra el horario semanal actualizado.

**Flujos alternos**
- 1a. El usuario selecciona un bloque existente para editarlo o eliminarlo.
- 3a. Horas inválidas: el sistema muestra un mensaje y vuelve al paso 2.

### CU-08 · Recibir recordatorio

| Campo | Detalle |
|---|---|
| Actor principal | Servicio de notificaciones |
| Actor secundario | Usuario registrado |
| Precondiciones | El usuario inició sesión en el cliente de escritorio o móvil y tiene tareas pendientes con hora. |
| Postcondiciones | El usuario recibe la notificación en su dispositivo. |
| Requisitos | RF-07 |

**Flujo principal**
1. El cliente obtiene las tareas pendientes del usuario desde la API.
2. El cliente determina el momento del recordatorio, 15 minutos antes de la fecha y hora de cada tarea. El cliente móvil programa las notificaciones de los próximos 7 días; el de escritorio revisa las tareas cada 30 segundos mientras está en ejecución, incluso con la ventana cerrada.
3. El servicio de notificaciones del dispositivo muestra el recordatorio.
4. El usuario selecciona la notificación y el cliente muestra la aplicación.

**Flujos alternos**
- 1a. La tarea no tiene hora: no se programa recordatorio.
- 2a. La tarea se modifica, se completa o se elimina: el cliente móvil reprograma sus notificaciones al realizar el cambio o al consultar la pantalla de inicio; el de escritorio aplica el cambio en la siguiente revisión.
- 2b. El usuario cierra la sesión: el cliente deja de emitir recordatorios.

### CU-09 · Consultar progreso diario

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión. |
| Postcondiciones | El cliente muestra el avance del día seleccionado. |
| Requisitos | RF-08 |

**Flujo principal**
1. El usuario abre la vista de progreso.
2. El cliente solicita el progreso de la fecha a la API.
3. El sistema calcula el total de tareas, las completadas y el porcentaje de avance.
4. El cliente muestra el resultado.

**Flujos alternos**
- 3a. No hay tareas en la fecha: el sistema responde con total cero y porcentaje cero.

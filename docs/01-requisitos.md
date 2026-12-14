# 01 · Requisitos

## 1. Alcance del sistema

MyRoutine es una aplicación multiplataforma (web, escritorio y móvil) que permite a una persona organizar su día a día mediante tareas, rutinas recurrentes y bloques de horario. Toda la información se almacena en un servidor central mediante una API REST, de modo que el usuario puede consultar los mismos datos desde cualquiera de los tres entornos.

El sistema permite gestionar actividades personales, realizar seguimiento de su cumplimiento y generar recordatorios locales en los entornos compatibles. Quedan fuera del alcance de esta versión el trabajo colaborativo entre usuarios, el modo sin conexión y la integración con calendarios externos.

## 2. Requisitos funcionales (RF)

| ID | Nombre | Descripción | Prioridad | Entorno |
|---|---|---|---|---|
| RF-01 | Registro de usuario | El sistema debe permitir que un usuario se registre con nombre, correo electrónico y contraseña, validando los datos ingresados y evitando el registro de correos duplicados. | Alta | Todos |
| RF-02 | Inicio y cierre de sesión | El sistema debe permitir iniciar sesión mediante correo y contraseña, informar cuando las credenciales sean inválidas y permitir cerrar la sesión eliminando el token de autenticación almacenado en el cliente. | Alta | Todos |
| RF-03 | Gestión de tareas | El sistema debe permitir crear, consultar, editar y eliminar tareas con título, descripción opcional, fecha, hora opcional y prioridad (baja, media o alta). La prioridad predeterminada será media. Las tareas deben poder consultarse mediante filtros de fecha y estado. | Alta | Todos |
| RF-04 | Gestión de rutinas | El sistema debe permitir crear, consultar, editar y eliminar rutinas que agrupan un conjunto de tareas y los días de la semana en que se repiten. En los días configurados, el sistema debe incluir las tareas de la rutina entre las tareas del día y registrar su cumplimiento de forma independiente para cada fecha. | Alta | Todos |
| RF-05 | Gestión de horarios | El sistema debe permitir registrar, consultar, editar y eliminar bloques de horario con día, hora de inicio, hora de fin y actividad, validando que la hora de finalización sea posterior a la hora de inicio dentro del mismo día. | Media | Todos |
| RF-06 | Cambiar estado de una tarea | El sistema debe permitir marcar una tarea como completada o devolverla a pendiente, almacenar su nuevo estado en el servidor y reflejar el cambio en los demás entornos al actualizar o consultar nuevamente la información. | Alta | Todos |
| RF-07 | Recordatorios | Los clientes de escritorio y móvil deben generar una notificación local 15 minutos antes de la fecha y hora de cada tarea pendiente que tenga una hora asignada, siempre que el cliente disponga de los permisos y condiciones de ejecución necesarios. Las tareas sin hora asignada no generan recordatorios. | Media | Escritorio, Móvil |
| RF-08 | Progreso diario | El sistema debe calcular y mostrar el total de tareas del día, las completadas y el porcentaje de avance. El total incluye las tareas puntuales de la fecha y las tareas de rutina programadas para ese día. El porcentaje se obtiene dividiendo las tareas completadas entre el total de tareas del día, multiplicando el resultado por 100 y redondeando al entero más cercano. Si no existen tareas, el porcentaje será 0 %. | Baja | Todos |

## 3. Requisitos no funcionales (RNF)

| ID | Atributo de calidad | Descripción | Criterio de aceptación |
|---|---|---|---|
| RNF-01 | Portabilidad | El sistema debe funcionar en navegadores web, escritorio (Windows) y dispositivos móviles (Android). | Los tres clientes consumen la misma API REST y permiten registrar usuarios, iniciar sesión, gestionar tareas y consultar la información almacenada en el servidor. |
| RNF-02 | Seguridad | Las contraseñas deben almacenarse mediante hashing seguro. Las peticiones a rutas protegidas deben autenticarse y autorizarse, garantizando que cada usuario solo pueda acceder a sus propios datos. | Uso de bcrypt para las contraseñas y validación de firma y expiración del JWT en las rutas protegidas. Las peticiones sin autenticación válida se rechazan y se impide el acceso a recursos de otros usuarios. |
| RNF-03 | Rendimiento | La API debe responder de forma ágil en condiciones normales de uso. | En una prueba de 100 peticiones de consulta de tareas, realizadas secuencialmente con el servidor iniciado y sin arranque en frío, al menos el 95 % debe responder en menos de 500 ms. Se documentarán las condiciones de ejecución de la prueba. |
| RNF-04 | Usabilidad | Las operaciones frecuentes deben realizarse mediante interfaces claras y con pocas interacciones. | Crear una tarea requiere como máximo tres acciones principales desde la pantalla de tareas: abrir el formulario, completar los campos requeridos y guardar. |
| RNF-05 | Mantenibilidad | El código debe organizarse en capas con responsabilidades separadas, facilitando su comprensión, modificación y mantenimiento. | La revisión del código permite identificar las capas de presentación, lógica de negocio y acceso a datos. Los clientes no acceden directamente a la base de datos. |
| RNF-06 | Disponibilidad | El servicio debe permanecer accesible durante el periodo de evaluación y la demostración, considerando las limitaciones del plan gratuito de hosting seleccionado. | Verificar que el endpoint `/api/salud` responda correctamente antes y durante la demostración. Documentar las instrucciones de recuperación o reinicio del servicio ante fallos. |

## 4. Restricciones

- Fecha de entrega: 3 de enero de 2027.
- Tecnologías: Node.js, Express, PostgreSQL, React, Electron y React Native.
- Uso exclusivo de herramientas y servicios gratuitos.
- Los tres entornos deben utilizar la misma API REST y la misma fuente central de datos.

## 5. Supuestos

- El usuario cuenta con conexión a internet para sincronizar su información entre entornos.
- Cada cuenta es de uso personal: un usuario solo accede a sus propios datos.
- El funcionamiento de los recordatorios depende de los permisos de notificación y las condiciones de ejecución de cada plataforma.
- Los bloques de horario se desarrollan dentro de un mismo día.

## 6. Validación de requisitos

Los requisitos serán verificados mediante pruebas funcionales, pruebas de integración y revisión de los atributos de calidad establecidos.

Como prueba principal de integración multiplataforma, se realizará el siguiente procedimiento:

1. Iniciar sesión con la misma cuenta de usuario en los tres entornos.
2. Crear una tarea desde la aplicación web.
3. Consultar la tarea desde la aplicación de escritorio.
4. Marcar la tarea como completada desde la aplicación móvil.
5. Actualizar la información en las aplicaciones web y de escritorio.
6. Verificar que el estado de la tarea coincida en las tres plataformas.

La prueba se considerará satisfactoria cuando los tres entornos reflejen la misma información almacenada en el servidor.

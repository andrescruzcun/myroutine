# Pruebas del cliente móvil

## Automatizadas (`npm test`)

Ejecutadas el 2026-12-27: **7 de 7 aprobadas**. Simulan `fetch`; no contactan la API real ni ejecutan la interfaz. Cubren: encabezado Bearer y consulta de tareas, cambio de estado, `401`, errores de validación, respuesta `204`, fallo de red, fechas y validaciones.

## Manuales en dispositivo (pendientes)

Aún no se han ejecutado. Registrar resultado y captura de pantalla de cada una.

| # | Prueba | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|
| 1 | Iniciar sesión con el usuario de demostración | Muestra el inicio con su nombre | Pendiente | |
| 2 | Contraseña incorrecta | "Correo o contraseña incorrectos" | Pendiente | |
| 3 | Registrar un usuario nuevo | Entra directamente a la app | Pendiente | |
| 4 | Cerrar y abrir la app | La sesión continúa | Pendiente | |
| 5 | Cerrar sesión | Vuelve a la bienvenida y no reingresa al reabrir | Pendiente | |
| 6 | Perfil | Nombre, correo y fecha de registro | Pendiente | |
| 7 | Crear, editar, completar y eliminar una tarea | La lista se actualiza | Pendiente | |
| 8 | Rutina: crear, agregar tarea, completar hoy | No queda completada en otros días | Pendiente | |
| 9 | Horario: crear, editar, eliminar | Agrupado por día | Pendiente | |
| 10 | Recorrer las cinco pestañas y el botón Atrás | Navegación sin errores | Pendiente | |
| 11 | Modo avión con sesión abierta | Mensaje de sin conexión y Reintentar | Pendiente | |
| 12 | Abrir la app en modo avión | Pantalla de reintento, sin perder la sesión | Pendiente | |
| 13 | Tarea a 17 minutos (APK) | Notificación en unos 2 minutos | Pendiente | |
| 14 | Dato creado en la web | Aparece en el móvil al refrescar | Pendiente | |

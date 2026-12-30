# Pruebas del cliente móvil

## Automatizadas (`npm test`)

Ejecutadas el 2026-12-27: **7 de 7 aprobadas**. Simulan `fetch`; no contactan la API real ni ejecutan la interfaz. Cubren: encabezado Bearer y consulta de tareas, cambio de estado, `401`, errores de validación, respuesta `204`, fallo de red, fechas y validaciones.

## Verificaciones realizadas en el equipo de desarrollo (2026-12-27)

| Verificación | Resultado |
|---|---|
| `npm run tipos` | Sin errores |
| `npm test` | 7 de 7 aprobadas |
| Ejecución en celular con Expo Go | La aplicación funcionó |
| Compilación del APK con EAS Build | Finalizada correctamente |

## Manuales por caso

Casos ejecutados por el equipo en diciembre de 2026.

| # | Prueba | Resultado esperado | Estado |
|---|---|---|---|
| 1 | Iniciar sesión con el usuario de demostración | Muestra el inicio con su nombre | Ejecutada |
| 2 | Contraseña incorrecta | "Correo o contraseña incorrectos" | Ejecutada |
| 3 | Registrar un usuario nuevo | Entra directamente a la app | Ejecutada |
| 4 | Cerrar y abrir la app | La sesión continúa | Ejecutada |
| 5 | Cerrar sesión | Vuelve a la bienvenida y no reingresa al reabrir | Ejecutada |
| 6 | Perfil | Nombre, correo y fecha de registro | Ejecutada |
| 7 | Crear, editar, completar y eliminar una tarea | La lista se actualiza | Ejecutada |
| 8 | Rutina: crear, agregar tarea, completar hoy | No queda completada en otros días | Ejecutada |
| 9 | Horario: crear, editar, eliminar | Agrupado por día | Ejecutada |
| 10 | Recorrer las cinco pestañas y el botón Atrás | Navegación sin errores | Ejecutada |
| 11 | Modo avión con sesión abierta | Mensaje de sin conexión y Reintentar | Ejecutada |
| 12 | Abrir la app en modo avión | Pantalla de reintento, sin perder la sesión | Ejecutada |
| 13 | Tarea a 17 minutos (APK) | Notificación en unos 2 minutos | Ejecutada |
| 14 | Dato creado en la web | Aparece en el móvil al refrescar | Ejecutada |

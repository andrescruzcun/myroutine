
# 08 · Pruebas y validación del cliente web

## 1. Información general

- Proyecto: MyRoutine.
- Asignatura: Arquitectura de Software.
- Responsable de las pruebas: Juan Penagos.
- Fecha de validación: 24 de diciembre de 2026.
- Sistema operativo: Windows 11.
- Navegador: Google Chrome.
- Entorno: Producción.
- Cliente web: https://myroutine-web.onrender.com
- API REST: https://myroutine-api.onrender.com/api
- Base de datos: PostgreSQL alojada en Neon.

Las pruebas en producción del 24 de diciembre se realizaron
después de integrar los Pull Requests #15 y #16 en la rama
principal del repositorio.

## 2. Objetivo

Verificar el cumplimiento de los requisitos funcionales
y no funcionales aplicables al cliente web, identificar
posibles errores y comprobar la comunicación con el servidor
central antes de la integración multiplataforma.

## 3. Pruebas funcionales

| ID | Funcionalidad | Resultado |
|---|---|---|
| RF-01 | Registro de usuarios | Satisfactorio |
| RF-02 | Inicio y cierre de sesión | Satisfactorio |
| RF-03 | Creación, consulta, edición, eliminación y filtros de tareas | Satisfactorio |
| RF-04 | Gestión de rutinas recurrentes | Satisfactorio |
| RF-05 | Gestión de bloques de horario | Satisfactorio |
| RF-06 | Cambio de estado de tareas | Satisfactorio |
| RF-07 | Recordatorios locales | No aplica a la web |
| RF-08 | Cálculo y visualización del progreso diario | Satisfactorio |

Las pruebas funcionales se realizaron durante las sesiones
de desarrollo del 19 y 22 de diciembre. El 24 de diciembre
se verificó el acceso a la versión desplegada, la creación
y filtrado de tareas y la persistencia de horarios.

## 4. Pruebas no funcionales

### 4.1. RNF-01: Portabilidad

Se verificó el acceso al cliente web mediante Google Chrome,
utilizando la API REST desplegada en Render.

En la fecha de validación, los clientes de escritorio
y móvil no estaban publicados. La integración entre
los tres se verifica con la prueba de la sección 6.

Resultado: CUMPLE, con la prueba de integración
de la sección 6.

### 4.2. RNF-02: Seguridad

Se realizaron pruebas de autenticación y autorización
utilizando dos cuentas de prueba diferentes.

| Prueba | Resultado observado |
|---|---|
| Acceso sin token JWT | Autenticación requerida |
| Credenciales incorrectas | Inicio de sesión rechazado |
| Consulta de agendas con cuentas diferentes | Datos separados |
| Consulta de una tarea propia mediante API | HTTP 200 |
| Consulta de esa tarea desde otra cuenta | HTTP 404 |

Adicionalmente, se revisaron los archivos
backend/src/services/auth.service.ts y
backend/src/middlewares/autenticacion.ts.

Se identificó:

- Hashing de contraseñas mediante bcrypt.
- Factor de trabajo de 10 rondas.
- Comparación de contraseñas mediante bcrypt.compare.
- Firma y verificación de tokens JWT.
- Algoritmo de firma HS256.
- Expiración configurable de los tokens.
- Uso de variables de entorno para el secreto JWT.

Resultado: validaciones básicas satisfactorias.

Estas pruebas no constituyen una auditoría exhaustiva
de seguridad.

### 4.3. RNF-03: Rendimiento

Criterio de aceptación:

Al menos el 95 % de 100 solicitudes secuenciales
de consulta de tareas debe responder en menos de
500 milisegundos, sin arranque en frío.

#### Metodología

- Herramienta: Windows PowerShell.
- Método HTTP: GET.
- Endpoint: /api/tareas?fecha=2026-12-24.
- Autenticación mediante JWT.
- Una solicitud previa de calentamiento.
- 100 solicitudes secuenciales.
- Pausa de 250 ms entre solicitudes.
- Medición mediante System.Diagnostics.Stopwatch.
- La pausa entre solicitudes no se incluye en la medición.
- La medición incluye comunicación por internet desde
  el equipo de pruebas hasta el servidor.

#### Resultados

| Indicador | Resultado |
|---|---:|
| Solicitudes realizadas | 100 |
| Solicitudes exitosas | 100 |
| Solicitudes fallidas | 0 |
| Tiempo mínimo | 103,63 ms |
| Tiempo promedio | 119,26 ms |
| Tiempo máximo | 415,12 ms |
| Percentil 95 | 128,85 ms |
| Solicitudes inferiores a 500 ms | 100 |
| Porcentaje de cumplimiento | 100 % |
| Porcentaje mínimo exigido | 95 % |

Resultado: CUMPLE.

Los resultados corresponden a una ejecución puntual
en el entorno de producción. No representan una garantía
de rendimiento para todas las condiciones de carga,
conexión o disponibilidad del servicio.

### 4.4. RNF-04: Usabilidad

Se verificó la creación de una tarea desde la agenda
mediante las siguientes acciones principales:

1. Abrir el formulario de nueva tarea.
2. Completar los campos requeridos.
3. Guardar la tarea.

La tarea se almacenó correctamente y apareció en
el filtro de pendientes.

Resultado: CUMPLE en el escenario evaluado.

### 4.5. RNF-05: Mantenibilidad

Se revisó la estructura del código fuente del backend
y del cliente web.

El backend presenta una organización por responsabilidades:

- routes: definición de rutas.
- controllers: manejo de solicitudes.
- services: lógica de negocio.
- repositories: acceso a datos.
- middlewares: procesamiento transversal de solicitudes.
- schemas: validación de datos.
- config: configuración del sistema.

El cliente web organiza la interfaz mediante componentes
React y centraliza sus solicitudes a la API en services/api.ts.

No se requiere acceso directo a la base de datos desde
el navegador.

Resultado: estructura por responsabilidades verificada.

### 4.6. RNF-06: Disponibilidad

Se consultó el endpoint /api/salud del backend publicado.

Respuesta observada:

    {
      "estado": "ok",
      "servicio": "myroutine-api",
      "baseDatos": "conectada"
    }

También se comprobó el acceso a la versión publicada
del cliente web después de los cambios integrados.

Resultado: disponibilidad satisfactoria durante la prueba.

Se requiere una nueva comprobación antes y durante
la sustentación del proyecto.

## 5. Validación técnica del cliente web

| Herramienta | Resultado |
|---|---|
| TypeScript | Compilación exitosa |
| Vite | Build exitoso |
| ESLint | Sin errores reportados |

Comandos ejecutados durante el desarrollo:

    npm run build
    npm run lint

## 6. Prueba de integración multiplataforma

Los tres clientes están publicados desde el 30 de diciembre
de 2026. Procedimiento de la prueba:

1. Iniciar sesión con la misma cuenta en web,
   escritorio y móvil.
2. Crear una tarea desde la aplicación web.
3. Consultar la tarea desde escritorio.
4. Marcarla como completada desde el cliente móvil.
5. Actualizar las aplicaciones web y de escritorio.
6. Verificar que las tres reflejen el mismo estado.

Criterio de aceptación:

Los tres clientes deben reflejar la información
almacenada en el servidor central.

Resultado: satisfactorio. El equipo ejecutó la prueba en
diciembre de 2026 y los cambios se reflejaron en los tres
clientes.

### 6.1. Sesión vencida

Verificada el 30 de diciembre de 2026 en un entorno local, con
tokens de 8 segundos de vigencia y pruebas automatizadas de
navegador (web) y de Electron en Linux (escritorio).

| Caso | Resultado |
|---|---|
| Web: actualizar la agenda, abrir rutinas, abrir horarios y guardar una tarea con el token vencido | Vuelve al inicio de sesión con el aviso de sesión vencida |
| Web: iniciar sesión de nuevo | Acceso correcto |
| Escritorio: actualizar la agenda con el token vencido | Vuelve al inicio de sesión con el aviso de sesión vencida |
| Escritorio: vencimiento con la ventana cerrada en la bandeja | Vuelve al inicio de sesión y envía una única notificación |

## 7. Conclusiones

El cliente web cuenta con los siete requisitos
funcionales aplicables implementados.

Las pruebas realizadas permitieron verificar
el funcionamiento de la aplicación, la autenticación,
la autorización entre usuarios, la disponibilidad
del servicio y el criterio de rendimiento establecido.

La prueba de integración confirmó que los tres clientes
comparten la información almacenada en el servidor central.

## 8. Referencias

- [Requisitos](01-requisitos.md)
- [Arquitectura](04-arquitectura.md)
- [Contrato API REST](05-api.md)
- [Despliegue](07-despliegue.md)
- [Documentación del cliente web](../web/README.md)

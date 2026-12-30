# Informe de desarrollo del cliente móvil

**Proyecto:** MyRoutine · Arquitectura de Software (Ingeniería de Sistemas, CUN)
**Responsable del módulo móvil:** Katheryn Rojas
**Fecha:** 27 de diciembre de 2026
**Rama:** `feature/app-movil` · **Pull Request:** #18

## 1. Objetivo

Desarrollar la aplicación Android de MyRoutine sobre la API REST existente, sin modificar el backend ni los clientes web y de escritorio.

## 2. Punto de partida

La carpeta `movil/` contenía un README y un directorio `src/` vacío. La tecnología prevista era React Native con Expo. Se tomaron como contrato [docs/05-api.md](../../docs/05-api.md) y los requisitos de [docs/01-requisitos.md](../../docs/01-requisitos.md), que además de autenticación, perfil, tareas y horarios incluyen registro, rutinas y recordatorios.

## 3. Tecnologías

| Elemento | Versión |
|---|---|
| Expo SDK | 58 |
| React Native / React | 0.88 / 19.3 |
| TypeScript | 6.0 |
| Navegación | React Navigation 7 |
| Token de sesión | expo-secure-store |
| Recordatorios | expo-notifications |
| Compilación del APK | EAS Build (perfil `preview`) |

## 4. Funcionalidades implementadas

| Requisito | Funcionalidad |
|---|---|
| RF-01 | Registro de usuario con validación |
| RF-02 | Inicio, persistencia y cierre de sesión; manejo de sesión vencida |
| RF-03 | Crear, consultar, editar y eliminar tareas, con filtros por fecha y estado |
| RF-04 | Crear, editar y eliminar rutinas y sus tareas |
| RF-05 | Crear, consultar, editar y eliminar bloques de horario |
| RF-06 | Completar tareas o devolverlas a pendiente |
| RF-07 | Notificación local 15 minutos antes (tareas pendientes con hora de los próximos 7 días) |
| RF-08 | Progreso diario en la pantalla de inicio |
| — | Perfil de solo lectura: la API no permite editarlo |

## 5. Arquitectura

Cliente de una arquitectura cliente-servidor por capas. Internamente separa presentación, estado, acceso a la API y utilidades. Los diagramas de componentes y de secuencia, la estructura de carpetas y los endpoints están en [arquitectura.md](arquitectura.md).

## 6. Proceso realizado

1. Análisis del repositorio y del contrato de la API.
2. Desarrollo de la aplicación en `movil/`.
3. Instalación de dependencias, revisión de tipos y pruebas automatizadas.
4. Ejecución en un celular con Expo Go.
5. Publicación de la rama `feature/app-movil` y apertura del Pull Request #18, con revisión solicitada.
6. Vinculación con EAS y compilación del APK.

El código y la documentación se elaboraron con asistencia de Claude (Anthropic). La instalación, la ejecución, la publicación en GitHub y la compilación se hicieron en el equipo de la responsable.

## 7. Resultados

La revisión de tipos terminó sin errores, las 7 pruebas automatizadas se aprobaron, la aplicación funcionó en el celular y el APK se compiló. El detalle está en [pruebas.md](pruebas.md).

## 8. Limitaciones y pendientes

- Registrar las pruebas manuales por caso, con capturas.
- Las pruebas automatizadas simulan la API y no cubren las pantallas.
- Se requiere conexión; no hay modo sin conexión.
- La primera petición puede tardar cerca de un minuto si el servidor gratuito está suspendido.
- `npm install` reporta 3 vulnerabilidades moderadas en dependencias; no se aplicó `npm audit fix --force` para no romper la compatibilidad con el SDK.
- El Pull Request #18 se integró en `main` el 28 de diciembre de 2026.

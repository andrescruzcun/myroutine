# Documentación de MyRoutine

Documentación de análisis, diseño, desarrollo y despliegue del sistema.

| Documento | Contenido |
|---|---|
| [01-requisitos.md](01-requisitos.md) | Alcance, requisitos funcionales y no funcionales, restricciones y supuestos |
| [02-actores.md](02-actores.md) | Usuarios objetivo, actores, roles y contexto operativo |
| [03-casos-de-uso.md](03-casos-de-uso.md) | Casos de uso y su especificación |
| [04-arquitectura.md](04-arquitectura.md) | Modelo 4+1, estilo arquitectónico, estructura modular y decisiones |
| [05-api.md](05-api.md) | Contrato de la API REST: endpoints, recursos, reglas de negocio y errores |
| [06-guia-desarrollo.md](06-guia-desarrollo.md) | Ejecución y pruebas de la API en un equipo de desarrollo |
| [07-despliegue.md](07-despliegue.md) | Despliegue de la API, la base de datos y el cliente web; publicación de ejecutables, operación y límites |
| [08-pruebas-web.md](08-pruebas-web.md) | Pruebas funcionales y no funcionales del cliente web |
| [diagramas/](diagramas/) | Diagramas UML y de arquitectura |
| [Cliente móvil](../movil/docs/arquitectura.md) | Arquitectura interna, [pruebas](../movil/docs/pruebas.md) e [informe de desarrollo](../movil/docs/informe.md) del cliente móvil |

## Flujo de contribución

1. Cada cambio se desarrolla en una rama creada desde `main` (por ejemplo, `docs/requisitos`).
2. Los cambios se integran a `main` mediante un Pull Request revisado por el equipo.

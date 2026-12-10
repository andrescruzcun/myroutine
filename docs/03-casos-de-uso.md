# 03 · Casos de uso

> **Responsable:** Katheryn
> **Alimenta en el documento IEEE:** 2.1 Modelo arquitectónico (vista de escenarios "+1" del modelo 4+1) y 2.3 Diagramas de secuencia.

## 1. Diagrama de casos de uso

_Guardar en `docs/diagramas/casos-de-uso.drawio` (o `.png`) y enlazarlo aquí._

Diagrama: [diagramas/casos-de-uso.png](diagramas/casos-de-uso.png)

## 2. Lista de casos de uso

| ID | Nombre | Actor principal | Requisitos relacionados |
|---|---|---|---|
| CU-01 | Registrarse | Visitante | RF-01 |
| CU-02 | Iniciar sesión | Visitante | RF-02 |
| CU-03 | Crear tarea | Usuario registrado | RF-03 |
| CU-04 | _…_ | | |

## 3. Especificación de casos de uso

Copia esta plantilla para cada caso de uso.

### CU-03 · Crear tarea (ejemplo)

| Campo | Detalle |
|---|---|
| Actor principal | Usuario registrado |
| Precondiciones | El usuario inició sesión. |
| Postcondiciones | La tarea queda guardada y visible en los tres entornos. |
| Requisitos | RF-03 |

**Flujo principal**
1. El usuario selecciona "Nueva tarea".
2. El sistema muestra el formulario (título, descripción, fecha, hora, prioridad).
3. El usuario completa los datos y confirma.
4. El sistema valida los datos y guarda la tarea.
5. El sistema muestra la tarea en la lista.

**Flujos alternos**
- 4a. Faltan datos obligatorios: el sistema muestra un mensaje y vuelve al paso 3.

**Excepciones**
- E1. Sin conexión con el servidor: el sistema informa que no se pudo guardar.

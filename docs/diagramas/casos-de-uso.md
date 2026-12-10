# Diagrama de casos de uso

Vista de escenarios (+1) del modelo 4+1. Relaciona los actores del sistema con los casos de uso definidos en [03-casos-de-uso.md](../03-casos-de-uso.md).

```mermaid
flowchart LR
    V["👤 Visitante"]
    U["👤 Usuario registrado"]
    N["⚙️ Servicio de notificaciones"]

    subgraph S["Sistema MyRoutine"]
        direction TB
        CU01(["CU-01 Registrarse"])
        CU02(["CU-02 Iniciar sesión"])
        CU03(["CU-03 Crear tarea"])
        CU04(["CU-04 Editar o eliminar tarea"])
        CU05(["CU-05 Marcar tarea completada"])
        CU06(["CU-06 Gestionar rutina"])
        CU07(["CU-07 Gestionar horario"])
        CU08(["CU-08 Recibir recordatorio"])
        CU09(["CU-09 Consultar progreso diario"])
    end

    V --- CU01
    V --- CU02
    U --- CU03
    U --- CU04
    U --- CU05
    U --- CU06
    U --- CU07
    U --- CU09
    CU08 --- N
    CU08 --- U

    CU06 -. "«include»" .-> CU03
    CU05 -. "«include»" .-> CU09
```

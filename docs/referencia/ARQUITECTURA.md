# Arquitectura

Tres programas en un repositorio: la interfaz, la API Node y un motor de análisis en Python que hoy es independiente.

## Capas

```mermaid
flowchart TB
  persona([<b>Navegador</b>])
  subgraph gWeb [frontend/src]
    direction LR
    pages[<b>pages</b><br/>componen la pantalla]
    hooks[<b>hooks</b><br/>carga, orden, selección]
    cliente[<b>services/api.ts</b><br/>HTTP y token]
    pages --> hooks --> cliente
  end
  subgraph gApi [backend-node/src]
    direction LR
    rutas[<b>routes y middleware</b><br/>sesión]
    control[<b>controllers y validators</b><br/>HTTP y datos de entrada]
    serv[<b>services</b><br/>sesión y exportación]
    repo[(<b>repositories</b><br/>métricas simuladas)]
    rutas --> control --> serv --> repo
  end
  subgraph gPy [backend-python/app]
    direction LR
    routers[<b>routers</b>]
    analisis[<b>services</b><br/>pandas y NumPy]
    routers --> analisis
  end
  persona --> pages
  cliente -->|/api y Bearer JWT| rutas

  classDef grupo fill:none,stroke:#8c959f,stroke-dasharray:4 4
  classDef cliente fill:#0969da,stroke:#0a3069,color:#fff,rx:8,ry:8
  classDef entrada fill:#8250df,stroke:#512a97,color:#fff,rx:8,ry:8
  classDef logica fill:#1a7f37,stroke:#0f5323,color:#fff,rx:8,ry:8
  classDef dato fill:#bc4c00,stroke:#762c00,color:#fff,rx:8,ry:8
  classDef externo fill:#57606a,stroke:#32383f,color:#fff,rx:8,ry:8
  class persona cliente
  class pages,hooks,cliente,rutas,control,routers entrada
  class serv,analisis logica
  class repo dato
  class gWeb,gApi,gPy grupo
```

### Interfaz

| Carpeta | Responsabilidad |
| --- | --- |
| `pages/` | Una por ruta. Elige qué mostrar; no pide datos por su cuenta |
| `components/ui/` | Piezas sin dominio: tabla, filtros, buscador, avisos |
| `components/<dominio>/` | Piezas de `mysql`, `mongo`, `queries`, `storage`, `connections`, `alerts` y `dashboard` |
| `components/detail/` | Lo que comparten las dos pantallas de detalle |
| `hooks/` | `useRemoteData` carga y refresca; `useSortedRows` ordena; `useSelectedDatabase` recuerda la base elegida |
| `services/api.ts` | Único lugar que habla con la API. Añade el token y vuelve al inicio de sesión con un 401 |
| `context/` | Sesión, motor, alertas y tema |

### API Node

| Carpeta | Responsabilidad |
| --- | --- |
| `index.ts`, `app.ts` | El primero abre el puerto; el segundo arma la aplicación y sirve a las pruebas |
| `config/` | Secreto, duración de la sesión y cuentas, desde el entorno |
| `routes/`, `middleware/` | Qué ruta llama a qué controlador, sesión y errores |
| `controllers/`, `validators/` | Traducen entre HTTP y los servicios; los esquemas son de zod |
| `services/` | Credenciales y tokens; contenido de la exportación |
| `repositories/` | Origen de las métricas. Aquí irían los conectores reales |

`shared/types` define los tipos que usan la interfaz y la API.

## Recorrido de un refresco

```mermaid
sequenceDiagram
  autonumber
  actor P as Persona
  box rgba(9, 105, 218, 0.25) Interfaz
    participant T as Topbar
    participant H as useRemoteData
  end
  box rgba(130, 80, 223, 0.25) Entrada
    participant A as authenticate
    participant C as metricsController
  end
  box rgba(188, 76, 0, 0.25) Datos
    participant R as simulatedMetrics
  end
  T->>H: evento dbm:refresh cada 3 s
  H->>A: GET /api/mysql/detail con Bearer
  alt token ausente o vencido
    A-->>H: 401
    H-->>P: vuelve al inicio de sesión
  else token válido
    A->>C: req.user
    C->>R: generateMockMysqlDetail()
    R-->>C: bases y tablas
    C-->>H: success, data, timestamp
    H-->>P: tabla actualizada, misma base elegida
  end
```

Si un refresco falla por otro motivo, `useRemoteData` conserva los últimos datos.

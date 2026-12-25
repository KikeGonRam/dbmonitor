# DBMonitor

Panel para vigilar bases de datos MySQL y MongoDB: consultas lentas, conexiones, almacenamiento y alertas. Es una demostración: hoy trabaja con datos simulados.

[![CI](https://github.com/KikeGonRam/dbmonitor/actions/workflows/ci.yml/badge.svg)](https://github.com/KikeGonRam/dbmonitor/actions/workflows/ci.yml)
![Licencia](https://img.shields.io/badge/licencia-MIT-green)

[Documentación](docs/README.md) · [Arquitectura](docs/referencia/ARQUITECTURA.md) · [API](docs/referencia/API.md) · [Contribuir](CONTRIBUTING.md) · [Seguridad](SECURITY.md)

![Resumen con indicadores y gráficas](docs/assets/capturas/panel/02-resumen.png)

## Funcionalidades

- Resumen con conexiones, consultas activas, espacio y tiempo encendido, que se actualiza cada 3 segundos.
- Consultas lentas con búsqueda y filtros por estado y duración.
- Detalle por motor: tablas de MySQL y colecciones de MongoDB.
- Alertas por gravedad y exportación a JSON o CSV.
- Inicio de sesión con JWT, tema claro y oscuro, y vista móvil.

## Arquitectura

```mermaid
flowchart LR
  persona([<b>Navegador</b>])
  front[<b>frontend</b><br/>React y Vite]
  subgraph servicios [Servicios]
    direction TB
    node[<b>backend-node</b><br/>sesión, métricas, exportación]
    py[<b>backend-python</b><br/>pronósticos, independiente]
  end
  datos[(<b>Datos simulados</b>)]
  persona --> front
  front -->|/api y Bearer JWT| node
  node --> datos
  py --> datos

  classDef grupo fill:none,stroke:#8c959f,stroke-dasharray:4 4
  classDef cliente fill:#0969da,stroke:#0a3069,color:#fff,rx:8,ry:8
  classDef entrada fill:#8250df,stroke:#512a97,color:#fff,rx:8,ry:8
  classDef logica fill:#1a7f37,stroke:#0f5323,color:#fff,rx:8,ry:8
  classDef dato fill:#bc4c00,stroke:#762c00,color:#fff,rx:8,ry:8
  classDef externo fill:#57606a,stroke:#32383f,color:#fff,rx:8,ry:8
  class persona cliente
  class front entrada
  class node,py logica
  class datos dato
  class servicios grupo
```

| Componente | Tecnología |
| --- | --- |
| Interfaz | React 18, TypeScript, Vite, Tailwind y Recharts |
| API | Node.js 22, Express 4, zod y JWT |
| Análisis | Python 3.12, FastAPI, pandas y NumPy |

## Inicio rápido

Requisitos: Docker con Compose.

```bash
git clone https://github.com/KikeGonRam/dbmonitor.git && cd dbmonitor
docker compose up --build
```

Abre <http://localhost:3000>. La [guía de instalación](docs/manual/INSTALACION.md) explica las cuentas de demostración, las variables y cómo trabajar sin Docker.

## Vista previa

| Consultas lentas | Detalle de MySQL |
| --- | --- |
| ![Consultas lentas con filtros](docs/assets/capturas/panel/03-consultas-lentas.png) | ![Tablas de una base MySQL](docs/assets/capturas/panel/07-mysql.png) |

## Pruebas

| Nivel | Comando | Qué comprueba |
| --- | --- | --- |
| UT, SIT y UAT | `npm test` | Interfaz y API: sesión, permisos, filtros y exportación |
| UT y SIT | `npm run test:python` | Motor de análisis y su configuración |

La [guía de pruebas](docs/referencia/PRUEBAS.md) incluye la matriz, la evidencia y lo que no se comprueba.

## Documentación

| Necesidad | Guía |
| --- | --- |
| Instalar y configurar | [Instalación](docs/manual/INSTALACION.md) |
| Ver todas las pantallas | [Uso](docs/manual/USO.md) |
| Capas y recorrido de una petición | [Arquitectura](docs/referencia/ARQUITECTURA.md) |
| Por qué está hecho así y sus límites | [Decisiones](docs/referencia/DECISIONES.md) |

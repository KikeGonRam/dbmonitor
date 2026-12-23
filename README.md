# DBMonitor

[![CI](https://github.com/KikeGonRam/dbmonitor/actions/workflows/ci.yml/badge.svg)](https://github.com/KikeGonRam/dbmonitor/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.112-009688?logo=fastapi&logoColor=white)
![Licencia](https://img.shields.io/badge/licencia-MIT-green)

Panel de observabilidad para bases de datos MySQL y MongoDB: KPIs, consultas lentas, conexiones,
almacenamiento y alertas, con vistas de detalle por motor y exportación a JSON y CSV.

> **Estado del proyecto: demostración con datos simulados.** Ni la API Node ni el motor Python se
> conectan hoy a una base de datos real; generan métricas de ejemplo. Sirve para ver la interfaz,
> la autenticación y la arquitectura completas. Conectar MySQL o MongoDB reales es el siguiente
> paso natural (ver [Limitaciones](#limitaciones-conocidas)).

![Panel principal](docs/capturas/dashboard-dark.png)

## Capturas

| Inicio de sesión | Consultas lentas |
| --- | --- |
| ![Inicio de sesión](docs/capturas/login.png) | ![Consultas lentas](docs/capturas/slow-queries.png) |
| **Almacenamiento** | **Alertas** |
| ![Almacenamiento](docs/capturas/storage.png) | ![Alertas](docs/capturas/alerts.png) |
| **Detalle MySQL** | **Detalle MongoDB** |
| ![Detalle MySQL](docs/capturas/mysql.png) | ![Detalle MongoDB](docs/capturas/mongodb.png) |

También hay tema claro: [panel en tema claro](docs/capturas/dashboard-light.png).

## Arquitectura

```
Navegador ──> Frontend (React + Vite, :3000)
                   │  /api/*  (proxy de Vite en desarrollo)
                   v
              API Node (Express, :4000)      JWT, métricas, exportación
              Motor Python (FastAPI, :8001)  análisis y pronósticos (servicio independiente)
```

| Carpeta | Contenido |
| --- | --- |
| `frontend/` | React 18, Vite, TypeScript, Tailwind y recharts. Pruebas con Jest y Testing Library. |
| `backend-node/` | Express, JWT (HS256), bcryptjs y zod. Pruebas con Jest y supertest. |
| `backend-python/` | FastAPI, pandas y numpy. Pruebas con pytest. |
| `shared/` | Tipos TypeScript compartidos entre frontend y API. |
| `scripts/` | Script de inicialización de MongoDB. |

La API Node y el motor Python son servicios independientes: hoy la API Node no llama al motor
Python. El motor expone sus propios endpoints de análisis (abajo).

## Requisitos

- Node.js 22 (o 20) y npm
- Python 3.12 para el motor de análisis
- Docker y Docker Compose v2, opcional

## Inicio rápido

```powershell
git clone https://github.com/KikeGonRam/dbmonitor.git
cd dbmonitor
npm install
npm run dev:node        # API en http://localhost:4000
npm run dev:frontend    # interfaz en http://localhost:3000
```

El motor Python se instala y arranca aparte:

```powershell
cd backend-python
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8001
```

Con Docker:

```powershell
docker compose up --build
```

### Acceso en desarrollo

Fuera de producción existen dos usuarios de demostración, `admin` (rol admin) y `viewer` (rol
viewer). Sus contraseñas por defecto están en `backend-node/src/config.ts` y la pantalla de login
las recuerda. **No existen en producción.**

## Configuración

Copia `.env.example` a `.env`. Variables principales:

| Variable | Uso |
| --- | --- |
| `JWT_SECRET` | Secreto de firma. **Obligatorio en producción, mínimo 32 caracteres**; sin él la API no arranca. En desarrollo hay un valor de respaldo. |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `8h`). |
| `DEFAULT_ADMIN_USER`, `DEFAULT_ADMIN_PASS` | Usuario y contraseña del administrador. En producción el usuario solo se crea si defines la contraseña. |
| `DEFAULT_VIEWER_USER`, `DEFAULT_VIEWER_PASS` | Igual, para el rol de solo lectura. |
| `CORS_ORIGIN` | Origen permitido para el frontend. |
| `PORT` | Puerto de la API Node (4000). |
| `VITE_API_URL` | Destino del proxy de desarrollo de Vite. |
| `MYSQL_*`, `MONGO_URI`, `MONGO_DB` | Reservadas para conectores reales; hoy no se usan para conectar. |

Para producción:

```powershell
$env:NODE_ENV = "production"
$env:JWT_SECRET = node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
$env:DEFAULT_ADMIN_PASS = "<una contraseña larga y propia>"
npm run build
npm run start --workspace=backend-node
```

## API

### Node (`:4000`)

| Método | Ruta | Descripción |
| --- | --- | --- |
| POST | `/api/auth/login` | Devuelve un token JWT y el usuario. |
| POST | `/api/auth/verify` | Valida un token. |
| GET | `/api/metrics/kpi`, `performance`, `slow-queries`, `connections`, `storage`, `alerts` | Métricas del panel. Requieren token. |
| GET | `/api/mysql/detail`, `/api/mongo/detail` | Detalle por motor. Requieren token. |
| POST | `/api/export` | Exporta una sección en JSON o CSV. Requiere token. |

### Python (`:8001`)

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/health` | Estado del servicio. |
| GET | `/mysql/slow-queries`, `/mongo/slow-operations` | Estadísticas de consultas u operaciones lentas. |
| GET | `/mysql/storage-forecast`, `/mongo/storage-forecast` | Regresión lineal del crecimiento y días hasta llenar la capacidad (`capacity_gb`). |
| GET | `/mysql/index-analysis` | Índices sin uso, faltantes y duplicados. |
| GET | `/mongo/doc-analysis` | Tamaño de documentos por base y colección. |

La documentación interactiva de FastAPI está en `http://localhost:8001/docs`.

## Pruebas y calidad

```powershell
npm run typecheck      # tipos de frontend y API
npm run lint           # ESLint
npm test               # Jest: frontend y API Node, con umbrales de cobertura
npm run test:python    # pytest con cobertura mínima del 90 %
```

Resultado actual: API Node 57 pruebas con cobertura cercana al 100 %, frontend 48 pruebas y motor
Python 19 pruebas con 100 % de cobertura. Las pruebas de la API cubren tokens expirados,
firmados con otro secreto y con `alg: none`, además de los permisos por rol.

El workflow [`ci.yml`](.github/workflows/ci.yml) ejecuta en cada pull request: tipos, lint, pruebas,
compilación, `npm audit` de producción, `ruff` y `pytest` en Python 3.12, y la construcción de las
imágenes Docker. Dependabot revisa npm, pip, Docker y GitHub Actions cada semana.

## Limitaciones conocidas

- Los datos son simulados. Para usar MySQL o MongoDB reales hay que agregar los conectores
  (`mysql2` y `mongodb` en Node, `mysql-connector-python` y `pymongo` en Python) y reemplazar los
  generadores de `backend-node/src/utils/mockData.ts` y `backend-python/app/services/`.
- No hay base de datos propia: los usuarios viven en memoria, definidos por variables de entorno.
- La API Node no consume el motor Python; son servicios paralelos.
- El `docker-compose.yml` es de desarrollo (recarga en caliente) y no incluye contenedores de
  MySQL ni de MongoDB.

## Seguridad

Consulta [SECURITY.md](SECURITY.md) para reportar vulnerabilidades y ver qué protege el proyecto.

## Licencia

MIT. Proyecto personal de aprendizaje.

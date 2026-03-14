# DBMonitor v3.0

Plataforma de observabilidad para bases de datos MySQL y MongoDB.
Stack: React 18 · Vite · TypeScript · Tailwind CSS · Node.js · FastAPI · Docker

---

## Estructura del monorepo

```
dbmonitor/
├── frontend/          React 18 + Vite + TypeScript
├── backend-node/      Node.js + Express + JWT
├── backend-python/    FastAPI + Pandas + PyMongo
├── shared/            Tipos TypeScript compartidos
└── docker-compose.yml Orquestación completa
```

## Requisitos

- Docker 24+ y Docker Compose v2
- Node.js 20+ (solo para desarrollo local sin Docker)
- Python 3.11+ (solo para desarrollo local sin Docker)

---

## Inicio rápido con Docker

```bash
# 1. Clonar y entrar al directorio
git clone <repo-url> dbmonitor && cd dbmonitor

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Levantar todos los servicios
docker compose up --build

# 4. Abrir en el navegador
open http://localhost:3000
```

Credenciales por defecto:
| Usuario  | Contraseña  | Rol    |
|----------|-------------|--------|
| admin    | admin123    | admin  |
| viewer   | viewer123   | viewer |

---

## Desarrollo local (sin Docker)

### Frontend
```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
```

### Backend Node
```bash
cd backend-node
npm install
npm run dev          # http://localhost:4000
```

### Backend Python
```bash
cd backend-python
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

---

## Variables de entorno

Crear `.env` en la raíz basándose en `.env.example`:

```env
# JWT
JWT_SECRET=cambia_esto_en_produccion
JWT_EXPIRES_IN=8h

# MySQL (simulado o real)
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=secret
MYSQL_DATABASE=dbmonitor

# MongoDB (simulado o real)
MONGO_URI=mongodb://localhost:27017
MONGO_DATABASE=dbmonitor

# Puertos
FRONTEND_PORT=3000
NODE_API_PORT=4000
PYTHON_API_PORT=8001
```

---

## Puertos

| Servicio       | Puerto |
|----------------|--------|
| Frontend       | 3000   |
| API Node.js    | 4000   |
| API Python     | 8001   |
| MySQL          | 3306   |
| MongoDB        | 27017  |

---

## Scripts disponibles

### Frontend
```bash
npm run dev       # Servidor de desarrollo
npm run build     # Build de producción
npm run preview   # Preview del build
npm run typecheck # Verificar TypeScript
npm run lint      # ESLint
```

### Backend Node
```bash
npm run dev       # ts-node-dev con hot reload
npm run build     # Compilar TypeScript
npm run start     # Iniciar desde dist/
npm run test      # Jest
```

### Backend Python
```bash
uvicorn main:app --reload  # Desarrollo
pytest                     # Tests
```

---

## Características v3.0

- **Dashboard** — KPIs en tiempo real, gráficas CPU/Mem/I/O, auto-refresh 3s
- **Slow Queries** — Tabla con filtros, filas expandibles, duración y estado
- **Connections** — Monitor de conexiones activas por usuario/host
- **Storage** — Uso por base de datos con barra de progreso y chart
- **Alerts** — Sistema de alertas con Acknowledge y Resolve
- **MySQL Drill-Down** — Distribución de engines, acordeón por DB y tablas
- **MongoDB Drill-Down** — Collections, avgDocSize, badges capped
- **Auth** — Login con JWT, guard de rutas, roles admin/viewer
- **Export** — JSON y CSV por sección
- **Temas** — Dark / Light con tokens CSS, toggle en topbar
- **Responsive** — Sidebar colapsable, overlay mobile, hamburger

---

## Arquitectura

```
Browser → Frontend (React/Vite :3000)
            ↓ /api/*
          Backend Node (:4000)   ← JWT auth, métricas, export
            ↓ /analysis/*
          Backend Python (:8001) ← análisis avanzado, forecasts
            ↓
          MySQL (:3306) + MongoDB (:27017)
```

---

## Licencia

MIT — Proyecto personal de aprendizaje.

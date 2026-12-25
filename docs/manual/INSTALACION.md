# Instalación

## Con Docker

```bash
docker compose up --build
```

| Servicio | Dirección |
| --- | --- |
| Interfaz | <http://localhost:3000> |
| API Node | <http://localhost:4000/health> |
| Motor Python | <http://localhost:8001/docs> |

El `docker-compose.yml` es de desarrollo: recarga el código al guardarlo.

## Sin Docker

Necesitas Node.js 22 y, para el motor de análisis, Python 3.12.

```bash
npm ci
npm run dev:node        # terminal 1
npm run dev:frontend    # terminal 2
```

El motor Python es independiente: la interfaz funciona sin él.

```bash
cd backend-python
python -m venv .venv    # actívalo antes de seguir
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8001
```

## Cuentas de demostración

Fuera de producción existen `admin` y `viewer`. Sus contraseñas por defecto están en `backend-node/src/config/index.ts`. En producción cada cuenta existe solo si defines su contraseña.

## Variables

Sin configurar nada, el entorno de desarrollo arranca. Para cambiar algo, copia `backend-node/.env.example` como `backend-node/.env`.

| Variable | Para qué sirve | Por defecto |
| --- | --- | --- |
| `JWT_SECRET` | Firma de los tokens. En producción es obligatoria y de 32 caracteres o más | valor de desarrollo |
| `JWT_EXPIRES_IN` | Duración de la sesión | `8h` |
| `DEFAULT_ADMIN_USER`, `DEFAULT_ADMIN_PASS` | Cuenta de administración | `admin` |
| `DEFAULT_VIEWER_USER`, `DEFAULT_VIEWER_PASS` | Cuenta de solo lectura | `viewer` |
| `CORS_ORIGIN` | Web que puede llamar a la API | `http://localhost:3000` |
| `PORT` | Puerto de la API Node | `4000` |
| `VITE_API_URL` | Destino de `/api` en desarrollo | `http://localhost:4000` |
| `NODE_API_URL` | Origen que acepta el motor Python | `http://localhost:4000` |

`MYSQL_*` y `MONGO_*` están reservadas para cuando haya conectores reales; hoy no conectan con nada.

## Compilar

```bash
npm run build
NODE_ENV=production npm run start --workspace=backend-node
```

`npm run build` deja la interfaz en `frontend/dist`. Un servidor web debe publicarla y reenviar `/api` a la API.

## Problemas comunes

| Síntoma | Causa y solución |
| --- | --- |
| La API no arranca y pide `JWT_SECRET` | `NODE_ENV` es `production`: define un secreto de 32 caracteres o más |
| En producción no se puede entrar | Falta `DEFAULT_ADMIN_PASS`; la API lo avisa al arrancar |
| `Too many login attempts` | Hay un límite de 20 intentos cada 15 minutos |
| Las pantallas dicen que no pudieron cargar | La API Node no está en marcha o `VITE_API_URL` apunta a otro puerto |

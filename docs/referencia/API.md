# API

## API Node · puerto 4000

| Método | Ruta | Sesión | Devuelve |
| --- | --- | --- | --- |
| GET | `/health` | no | Estado del servicio |
| POST | `/api/auth/login` | no | Token y usuario |
| POST | `/api/auth/verify` | token en la cabecera | `valid` y el usuario |
| GET | `/api/metrics/kpi` | sí | Indicadores del resumen |
| GET | `/api/metrics/performance` | sí | Serie de CPU, memoria y disco |
| GET | `/api/metrics/slow-queries` | sí | Consultas lentas |
| GET | `/api/metrics/connections` | sí | Conexiones |
| GET | `/api/metrics/storage` | sí | Espacio por base |
| GET | `/api/metrics/alerts` | sí | Alertas |
| GET | `/api/mysql/detail`, `/api/mongo/detail` | sí | Bases con sus tablas o colecciones |
| POST | `/api/export` | sí | Archivo JSON o CSV |

Las métricas aceptan `engine` (`mysql` o `mongodb`). `performance` acepta además `range` (`1h`, `6h`, `24h`, `7d`, `30d`). Un valor desconocido usa `mysql` y `1h`.

Los dos roles, `admin` y `viewer`, pueden leer y exportar lo mismo. `requireRole` existe y tiene pruebas, pero ninguna ruta lo usa todavía.

### Ejemplo

```bash
curl -X POST http://localhost:4000/api/export \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"format":"json","sections":["overview"],"engine":"mysql","range":"1h"}'
```

### Errores

Todos, salvo `/api/auth/verify`, tienen la forma `{ success: false, error, code, timestamp }`.

| Código | Cuándo |
| --- | --- |
| 400 | El cuerpo no cumple el esquema |
| 401 | Credenciales incorrectas, o token ausente, vencido o mal firmado |
| 404 | La ruta no existe |
| 429 | Más de 20 peticiones a `/api/auth` en 15 minutos |
| 500 | Fallo interno; en producción sin detalles |

## Motor Python · puerto 8001

No pide sesión: no lo publiques fuera de tu equipo. Su documentación interactiva está en `/docs`.

![Documentación interactiva del motor](../assets/capturas/api/01-motor-python.png)

| Ruta | Devuelve |
| --- | --- |
| `/health` | Estado del servicio |
| `/mysql/slow-queries`, `/mongo/slow-operations` | Promedio, máximo, percentil 95 y las cinco peores |
| `/mysql/storage-forecast`, `/mongo/storage-forecast` | Tendencia y días hasta llenar `capacity_gb` (500 por defecto) |
| `/mysql/index-analysis` | Índices sin uso, faltantes y duplicados |
| `/mongo/doc-analysis` | Tamaño de los documentos de `database` y `collection` |

Respuesta real de `/mysql/storage-forecast?capacity_gb=100`, recortada:

```json
{"current_gb": 69.03, "days_until_full": 48,
 "trend": [{"timestamp": "2026-11-25T05:17:54", "used_gb": 60.0, "growth_rate": 0.645}]}
```

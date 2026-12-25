# Pruebas

## Niveles

| Nivel | Interfaz | API Node | Motor Python |
| --- | --- | --- | --- |
| UT · `tests/UT` | 43 | 12 | 4 |
| SIT · `tests/SIT` | 19 | 45 | 15 |
| UAT · `tests/UAT` | | 1 | |

```bash
npm test               # interfaz y API, con mínimos de cobertura
npm run test:python    # motor, mínimo del 90 %
```

No necesitan bases de datos ni servicios en marcha.

## Qué cubre cada archivo

| Funcionalidad | Nivel | Archivo |
| --- | --- | --- |
| Formatos de tamaño, tiempo y números | UT | `frontend/tests/UT/helpers.test.ts` |
| Carga, refresco, orden y base elegida | UT | `frontend/tests/UT/hooks.test.ts` |
| Iconos y estado vacío | UT | `frontend/tests/UT/ui.test.tsx` |
| Sesión en la interfaz y rutas protegidas | SIT | `frontend/tests/SIT/auth.test.tsx` |
| MySQL, MongoDB, consultas lentas y almacenamiento | SIT | `frontend/tests/SIT/paginas.test.tsx` |
| Secreto, duración y cuentas por entorno | UT | `backend-node/tests/UT/config.test.ts` |
| Entrada, credenciales incorrectas y verificación | SIT | `backend-node/tests/SIT/auth.test.ts` |
| Token vencido, de otro secreto o sin firma; roles; errores | SIT | `backend-node/tests/SIT/middleware.test.ts` |
| Métricas, detalle y exportación | SIT | `backend-node/tests/SIT/routes.test.ts` |
| Entrar, revisar, exportar y comprobar la sesión | UAT | `backend-node/tests/UAT/recorrido.test.ts` |
| Configuración sin contraseñas escritas | UT | `backend-python/tests/UT/test_settings.py` |
| Análisis, pronósticos, CORS y valores no válidos | SIT | `backend-python/tests/SIT/test_api.py` |

## Evidencia

Última ejecución local, 24 de diciembre de 2026:

```text
Interfaz       Tests: 62 passed, 62 total    líneas 96.51 %
API Node       Tests: 58 passed, 58 total    líneas 100 %
Motor Python   19 passed                     cobertura 100 %
```

El [historial del CI](https://github.com/KikeGonRam/dbmonitor/actions/workflows/ci.yml) repite estas pruebas, compila y construye las imágenes de Docker en cada PR.

## Qué no se comprueba

- Las gráficas: en las pruebas no tienen tamaño y Recharts no las dibuja. Se revisan en las capturas.
- Las pantallas de inicio de sesión, conexiones, alertas y resumen no tienen pruebas propias.
- El límite de intentos de `/api/auth`.
- La conexión con MySQL o MongoDB reales, que no existe.

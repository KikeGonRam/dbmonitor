# Decisiones y límites

## Decisiones

| Decisión | Motivo |
| --- | --- |
| Datos simulados en `repositories/` | Permite ver todo el panel sin una base. Un conector real solo cambia esa carpeta |
| Sin `JWT_SECRET` largo, producción no arranca | Es mejor fallar que firmar con un secreto conocido |
| Las cuentas viven en variables de entorno | No hay base propia. En producción no se crea ninguna cuenta sin contraseña explícita |
| Tipos en `shared/` | La interfaz y la API no pueden describir la misma respuesta de dos formas |
| Un hook de carga para todas las pantallas | Antes cada una repetía el suyo, y la de MySQL perdía la base elegida en cada refresco |
| Tipado con `noEmit` en la interfaz | `tsc` dejaba archivos `.js` que tapaban a los `.tsx` |

## Límites conocidos

- Nada de lo que muestra viene de una base real.
- La API Node y el motor Python no se hablan entre sí.
- Reconocer o resolver una alerta no se guarda.
- La pantalla de entrada recuerda la cuenta de demostración también en producción, aunque allí no exista.
- El límite de intentos vive en memoria: se reinicia con la API.
- `docker-compose.yml` es solo para desarrollo.
- `scripts/` guarda un esquema inicial de MySQL y MongoDB que ningún servicio usa todavía.
- `npm audit` avisa de una vulnerabilidad moderada en `qs`, que llega con Express 4. El CI solo falla con gravedad alta.

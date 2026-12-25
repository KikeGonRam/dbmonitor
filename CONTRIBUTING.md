# Contribuir

1. Crea una rama desde `main`.
2. Prepara el entorno con la [guía de instalación](docs/manual/INSTALACION.md).
3. Respeta las capas de [ARQUITECTURA](docs/referencia/ARQUITECTURA.md): las páginas no piden datos por su cuenta y los controladores no contienen reglas.
4. Si cambia la forma de una respuesta, actualiza `shared/types`.
5. Ejecuta `npm run typecheck`, `npm run lint` y `npm test`. Si tocas Python, `ruff check .` y `pytest` dentro de `backend-python`.
6. Abre un PR explicando qué cambia y cómo lo comprobaste.

No subas archivos `.env`. Genera las claves de las pruebas al vuelo, sin escribirlas en el código.

# Politica de seguridad

## Versiones con soporte

Solo se mantiene la rama `main` (version 3.x).

## Como reportar una vulnerabilidad

No abras un issue publico. Usa el aviso privado de GitHub:
**Security > Report a vulnerability** en este repositorio.

Se responde en un plazo razonable y se coordina la correccion antes de publicar los detalles.

## Que cubre este proyecto

- La API Node autentica con JWT firmado con HS256. En produccion exige un `JWT_SECRET` de al
  menos 32 caracteres y no arranca sin el.
- Los usuarios de demostracion (`admin` y `viewer`) solo existen fuera de produccion. En
  produccion se crean unicamente si defines sus contrasenas con `DEFAULT_ADMIN_PASS` y
  `DEFAULT_VIEWER_PASS`.
- No hay credenciales de bases de datos en el codigo. Las variables `MYSQL_*` y `MONGO_*` se
  leen del entorno.
- Los datos que muestra la aplicacion son simulados: el proyecto no se conecta a bases de datos
  reales, por lo que no maneja datos de terceros.

## Dependencias

Dependabot revisa npm, pip, Docker y GitHub Actions cada semana, y el CI ejecuta
`npm audit` sobre las dependencias de produccion.

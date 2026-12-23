import 'dotenv/config'
import app from './app'
import { getJwtSecret, isProduction, loadUsers } from './config'

const PORT = process.env.PORT ?? 4000

// Falla al arrancar (no al primer login) si la configuración de seguridad es inválida.
getJwtSecret()

if (isProduction() && loadUsers().length === 0) {
  console.warn(
    '[Aviso] Producción sin usuarios: define DEFAULT_ADMIN_PASS y/o DEFAULT_VIEWER_PASS para poder iniciar sesión.',
  )
}

app.listen(PORT, () => {
  console.log(`DBMonitor API escuchando en http://localhost:${PORT}`)
  console.log(`  ENV: ${process.env.NODE_ENV ?? 'development'}`)
})

/**
 * Configuración sensible de la API, leída del entorno.
 *
 * Reglas de seguridad:
 *  - En producción el secreto JWT es obligatorio y debe tener al menos 32 caracteres.
 *    Si falta, la API no arranca (mejor fallar que firmar tokens con un secreto conocido).
 *  - Los usuarios de demostración (admin/viewer) solo existen fuera de producción, o en
 *    producción únicamente si defines sus contraseñas por variables de entorno.
 */
import bcrypt from 'bcryptjs'
import type { User } from '../../../shared/types'

/** Secreto usado solo en desarrollo y pruebas cuando no se define JWT_SECRET. */
const DEV_SECRET = 'dbmonitor-solo-desarrollo-no-usar-en-produccion'

/** Longitud mínima aceptada para JWT_SECRET en producción. */
export const MIN_SECRET_LENGTH = 32

export function isProduction(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV === 'production'
}

/** Devuelve el secreto con el que se firman y verifican los tokens JWT. */
export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET
  if (isProduction(env)) {
    if (!secret || secret.length < MIN_SECRET_LENGTH) {
      throw new Error(
        `JWT_SECRET es obligatorio en producción y debe tener al menos ${MIN_SECRET_LENGTH} caracteres`,
      )
    }
    return secret
  }
  return secret || DEV_SECRET
}

/** Duración de los tokens. Acepta JWT_EXPIRES_IN (documentada) y JWT_EXPIRES (antigua). */
export function getJwtExpires(env: NodeJS.ProcessEnv = process.env): string {
  return env.JWT_EXPIRES_IN || env.JWT_EXPIRES || '8h'
}

export interface StoredUser extends User {
  passwordHash: string
}

/**
 * Construye la lista de usuarios a partir del entorno.
 *
 * Fuera de producción, si no defines contraseña se usan las de demostración
 * (admin123 / viewer123). En producción un usuario sin contraseña definida no se crea.
 */
export function loadUsers(env: NodeJS.ProcessEnv = process.env): StoredUser[] {
  const production = isProduction(env)
  const definitions: Array<{ id: string; username: string; role: User['role']; password?: string }> = [
    {
      id: 'usr-001',
      username: env.DEFAULT_ADMIN_USER || 'admin',
      role: 'admin',
      password: env.DEFAULT_ADMIN_PASS || (production ? undefined : 'admin123'),
    },
    {
      id: 'usr-002',
      username: env.DEFAULT_VIEWER_USER || 'viewer',
      role: 'viewer',
      password: env.DEFAULT_VIEWER_PASS || (production ? undefined : 'viewer123'),
    },
  ]

  return definitions
    .filter((d): d is typeof d & { password: string } => Boolean(d.password))
    .map(({ password, ...user }) => ({ ...user, passwordHash: bcrypt.hashSync(password, 10) }))
}

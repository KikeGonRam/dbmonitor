import jwt from 'jsonwebtoken'
import { getJwtSecret } from '../src/config'

/** Token válido para pruebas, firmado con el mismo secreto que usa la API. */
export function tokenFor(role: 'admin' | 'viewer' = 'viewer', options: jwt.SignOptions = {}): string {
  const user = { id: `usr-${role}`, username: role, role }
  return jwt.sign(user, getJwtSecret(), { algorithm: 'HS256', expiresIn: '5m', ...options })
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` })

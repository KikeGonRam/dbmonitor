import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type { LoginResponse, User } from '../../../shared/types'
import { getJwtExpires, getJwtSecret, loadUsers, type StoredUser } from '../config'

// Se cargan una sola vez: el hash de bcrypt es costoso.
let users: StoredUser[] | undefined

/** Comprueba las credenciales; devuelve `null` si el usuario o la clave no coinciden. */
export async function login(username: string, password: string): Promise<LoginResponse | null> {
  users ??= loadUsers()
  const found = users.find(u => u.username === username)
  if (!found || !(await bcrypt.compare(password, found.passwordHash))) return null

  const user: User = { id: found.id, username: found.username, role: found.role }
  const token = jwt.sign(user, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: getJwtExpires(),
  } as jwt.SignOptions)
  return { token, user }
}

/** Devuelve el usuario del token o lanza un error si no es válido. */
export function verifyToken(token: string): User {
  return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as User
}

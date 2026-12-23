import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt    from 'jsonwebtoken'
import { z }  from 'zod'
import type { LoginResponse, User } from '../../../shared/types'
import { getJwtExpires, getJwtSecret, loadUsers, type StoredUser } from '../config'

const router = Router()

// ── Usuarios ───────────────────────────────────────────────────────────────
// Se cargan una sola vez (el hash de bcrypt es costoso). Vienen del entorno,
// ver config.ts: en producción no hay usuarios sin contraseñas explícitas.
let users: StoredUser[] | undefined
function getUsers(): StoredUser[] {
  users ??= loadUsers()
  return users
}

const LoginSchema = z.object({
  username: z.string().min(1).max(50),
  password: z.string().min(1).max(100),
})

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  const parsed = LoginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: 'Invalid request body',
      code: 400,
      timestamp: new Date().toISOString(),
    })
  }

  const { username, password } = parsed.data
  const found = getUsers().find(u => u.username === username)

  if (!found || !(await bcrypt.compare(password, found.passwordHash))) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials',
      code: 401,
      timestamp: new Date().toISOString(),
    })
  }

  const user: User = { id: found.id, username: found.username, role: found.role }
  const token = jwt.sign(user, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: getJwtExpires(),
  } as jwt.SignOptions)

  const response: LoginResponse = { token, user }
  return res.json({ success: true, data: response, timestamp: new Date().toISOString() })
})

// POST /api/auth/verify
router.post('/verify', (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ valid: false })
  try {
    const user = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as User
    return res.json({ valid: true, user })
  } catch {
    return res.status(401).json({ valid: false })
  }
})

export default router

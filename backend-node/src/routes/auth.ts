import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt    from 'jsonwebtoken'
import { z }  from 'zod'
import type { LoginResponse, User } from '../../../shared/types'

const router = Router()
const JWT_SECRET  = process.env.JWT_SECRET  ?? 'dbmonitor-dev-secret-change-in-prod'
const JWT_EXPIRES = process.env.JWT_EXPIRES ?? '8h'

// ── Simulated users (replace with DB in production) ────────────────────────
const USERS: Array<User & { passwordHash: string }> = [
  {
    id:           'usr-001',
    username:     'admin',
    role:         'admin',
    passwordHash: bcrypt.hashSync('admin123', 10),
  },
  {
    id:           'usr-002',
    username:     'viewer',
    role:         'viewer',
    passwordHash: bcrypt.hashSync('viewer123', 10),
  },
]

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
  const found = USERS.find(u => u.username === username)

  if (!found || !(await bcrypt.compare(password, found.passwordHash))) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials',
      code: 401,
      timestamp: new Date().toISOString(),
    })
  }

  const user: User = { id: found.id, username: found.username, role: found.role }
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: JWT_EXPIRES } as object)

  const response: LoginResponse = { token, user }
  return res.json({ success: true, data: response, timestamp: new Date().toISOString() })
})

// POST /api/auth/verify
router.post('/verify', (req: Request, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ valid: false })
  try {
    const user = jwt.verify(token, JWT_SECRET) as User
    return res.json({ valid: true, user })
  } catch {
    return res.status(401).json({ valid: false })
  }
})

export default router

import type { Request, Response } from 'express'
import * as authService from '../services/authService'
import { fail, ok } from '../utils/responses'
import { LoginSchema } from '../validators/auth'

export async function login(req: Request, res: Response) {
  const parsed = LoginSchema.safeParse(req.body)
  if (!parsed.success) return fail(res, 400, 'Invalid request body')

  const session = await authService.login(parsed.data.username, parsed.data.password)
  return session ? ok(res, session) : fail(res, 401, 'Invalid credentials')
}

export function verify(req: Request, res: Response) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ valid: false })
  try {
    return res.json({ valid: true, user: authService.verifyToken(token) })
  } catch {
    return res.status(401).json({ valid: false })
  }
}

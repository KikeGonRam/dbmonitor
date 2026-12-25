import { Request, Response, NextFunction } from 'express'
import type { User } from '../../../shared/types'
import { verifyToken } from '../services/authService'
import { fail } from '../utils/responses'

export interface AuthRequest extends Request {
  user?: User
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return fail(res, 401, 'Authorization header missing or malformed')

  try {
    req.user = verifyToken(header.slice(7))
  } catch {
    return fail(res, 401, 'Invalid or expired token')
  }
  return next()
}

export function requireRole(role: User['role']) {
  return (req: AuthRequest, res: Response, next: NextFunction) =>
    req.user?.role === role ? next() : fail(res, 403, 'Insufficient permissions')
}

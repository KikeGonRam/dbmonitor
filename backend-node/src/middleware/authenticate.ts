import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import type { User } from '../../../shared/types'

export interface AuthRequest extends Request {
  user?: User
}

const JWT_SECRET = process.env.JWT_SECRET ?? 'dbmonitor-dev-secret-change-in-prod'

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authorization header missing or malformed',
      code: 401,
      timestamp: new Date().toISOString(),
    })
  }

  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, JWT_SECRET) as User
    req.user = payload
    next()
  } catch {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
      code: 401,
      timestamp: new Date().toISOString(),
    })
  }
}

export function requireRole(role: User['role']) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
        code: 403,
        timestamp: new Date().toISOString(),
      })
    }
    next()
  }
}

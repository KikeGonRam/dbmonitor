import { Request, Response, NextFunction } from 'express'
import { isProduction } from '../config'
import { fail } from '../utils/responses'

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // Express identifica un manejador de errores por sus 4 argumentos, aunque no use _next.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  console.error('[Error]', err.message)
  fail(res, 500, isProduction() ? 'Internal server error' : err.message)
}

export function notFound(_req: Request, res: Response) {
  fail(res, 404, 'Route not found')
}

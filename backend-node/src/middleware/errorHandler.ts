import { Request, Response, NextFunction } from 'express'

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  // Express identifica un manejador de errores por sus 4 argumentos, aunque no use _next.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
) {
  console.error('[Error]', err.message)
  res.status(500).json({
    success:   false,
    error:     process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    code:      500,
    timestamp: new Date().toISOString(),
  })
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({
    success:   false,
    error:     'Route not found',
    code:      404,
    timestamp: new Date().toISOString(),
  })
}

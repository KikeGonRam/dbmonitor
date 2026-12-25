import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import app from '../../src/app'
import { errorHandler } from '../../src/middleware/errorHandler'
import { AuthRequest, requireRole } from '../../src/middleware/authenticate'
import { bearer, tokenFor } from '../helpers'

describe('authenticate (vía /api/metrics/kpi)', () => {
  it('sin cabecera Authorization devuelve 401', async () => {
    const res = await request(app).get('/api/metrics/kpi')
    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
  })

  it('con esquema distinto de Bearer devuelve 401', async () => {
    const res = await request(app).get('/api/metrics/kpi').set('Authorization', `Basic ${tokenFor()}`)
    expect(res.status).toBe(401)
  })

  it('rechaza un token expirado', async () => {
    const res = await request(app)
      .get('/api/metrics/kpi')
      .set(bearer(tokenFor('viewer', { expiresIn: -10 })))
    expect(res.status).toBe(401)
    expect(res.body.error).toMatch(/expired|Invalid/i)
  })

  it('rechaza un token firmado con otro secreto', async () => {
    const forged = jwt.sign({ id: 'x', username: 'admin', role: 'admin' }, 'otro-secreto-distinto')
    const res = await request(app).get('/api/metrics/kpi').set(bearer(forged))
    expect(res.status).toBe(401)
  })

  it('rechaza un token sin firma (alg none)', async () => {
    const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url')
    const body = Buffer.from(JSON.stringify({ id: 'x', username: 'admin', role: 'admin' })).toString('base64url')
    const res = await request(app).get('/api/metrics/kpi').set(bearer(`${header}.${body}.`))
    expect(res.status).toBe(401)
  })

  it('acepta un token válido', async () => {
    const res = await request(app).get('/api/metrics/kpi').set(bearer(tokenFor()))
    expect(res.status).toBe(200)
  })
})

describe('requireRole', () => {
  const run = (role: 'admin' | 'viewer' | undefined) => {
    const status = jest.fn().mockReturnThis()
    const json = jest.fn()
    const next = jest.fn() as NextFunction
    const req = { user: role ? { id: '1', username: 'u', role } : undefined } as AuthRequest
    requireRole('admin')(req, { status, json } as unknown as Response, next)
    return { status, next }
  }

  it('deja pasar al rol exigido', () => {
    const { next } = run('admin')
    expect(next).toHaveBeenCalled()
  })

  it('devuelve 403 a otro rol', () => {
    const { status, next } = run('viewer')
    expect(status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })

  it('devuelve 403 si no hay usuario', () => {
    expect(run(undefined).status).toHaveBeenCalledWith(403)
  })
})

describe('errorHandler y rutas desconocidas', () => {
  const res = () => {
    const status = jest.fn().mockReturnThis()
    const json = jest.fn()
    return { status, json, res: { status, json } as unknown as Response }
  }
  const original = process.env.NODE_ENV
  afterEach(() => {
    process.env.NODE_ENV = original
    jest.restoreAllMocks()
  })

  it('en desarrollo muestra el mensaje del error', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
    const r = res()
    process.env.NODE_ENV = 'development'
    errorHandler(new Error('detalle interno'), {} as Request, r.res, jest.fn())
    expect(r.status).toHaveBeenCalledWith(500)
    expect(r.json.mock.calls[0][0].error).toBe('detalle interno')
  })

  it('en producción oculta el mensaje del error', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined)
    const r = res()
    process.env.NODE_ENV = 'production'
    errorHandler(new Error('detalle interno'), {} as Request, r.res, jest.fn())
    expect(r.json.mock.calls[0][0].error).toBe('Internal server error')
  })

  it('una ruta inexistente devuelve 404 en JSON', async () => {
    const r = await request(app).get('/no-existe')
    expect(r.status).toBe(404)
    expect(r.body.error).toBe('Route not found')
  })

  it('/health responde ok sin autenticación', async () => {
    const r = await request(app).get('/health')
    expect(r.status).toBe(200)
    expect(r.body.status).toBe('ok')
  })
})

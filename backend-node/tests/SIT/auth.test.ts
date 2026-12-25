import { randomBytes } from 'node:crypto'
import request from 'supertest'
import app from '../../src/app'
import { bearer, tokenFor } from '../helpers'

// Contraseñas generadas en cada ejecución: la API las lee del entorno al primer login,
// así no hay credenciales escritas en el repositorio.
const adminPass = randomBytes(12).toString('hex')
const viewerPass = randomBytes(12).toString('hex')
process.env.DEFAULT_ADMIN_PASS = adminPass
process.env.DEFAULT_VIEWER_PASS = viewerPass

// El limitador de /api/auth permite 20 peticiones por proceso de prueba: no exceder.
describe('POST /api/auth/login', () => {
  it('devuelve token y usuario con credenciales válidas, sin exponer el hash', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: adminPass })
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(typeof res.body.data.token).toBe('string')
    expect(res.body.data.user).toEqual({ id: 'usr-001', username: 'admin', role: 'admin' })
    expect(JSON.stringify(res.body)).not.toContain('passwordHash')
  })

  it('el token emitido sirve para consultar rutas protegidas', async () => {
    const login = await request(app).post('/api/auth/login').send({ username: 'viewer', password: viewerPass })
    const res = await request(app).get('/api/metrics/kpi').set(bearer(login.body.data.token))
    expect(res.status).toBe(200)
  })

  it('rechaza una contraseña incorrecta con 401', async () => {
    const wrongPass = randomBytes(12).toString('hex')
    const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: wrongPass })
    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
  })

  it('rechaza un usuario inexistente con el mismo 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'nadie', password: adminPass })
    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Invalid credentials')
  })

  it('valida el cuerpo: sin contraseña devuelve 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin' })
    expect(res.status).toBe(400)
  })

  it('valida el cuerpo: campos demasiado largos devuelven 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'a'.repeat(51), password: 'x' })
    expect(res.status).toBe(400)
  })
})

describe('POST /api/auth/verify', () => {
  it('acepta un token válido y devuelve el usuario', async () => {
    const res = await request(app).post('/api/auth/verify').set(bearer(tokenFor('admin')))
    expect(res.status).toBe(200)
    expect(res.body.valid).toBe(true)
    expect(res.body.user.role).toBe('admin')
  })

  it('rechaza si no hay token', async () => {
    const res = await request(app).post('/api/auth/verify')
    expect(res.status).toBe(401)
    expect(res.body.valid).toBe(false)
  })

  it('rechaza un token basura', async () => {
    const res = await request(app).post('/api/auth/verify').set(bearer('no-es-un-jwt'))
    expect(res.status).toBe(401)
  })
})

/** Recorrido de una persona con el rol de solo lectura, de principio a fin y por HTTP. */
import { randomBytes } from 'node:crypto'
import request from 'supertest'
import app from '../../src/app'
import { bearer } from '../helpers'

it('entra, revisa el panel y el detalle, exporta y su sesión se puede comprobar', async () => {
  const clave = randomBytes(12).toString('hex')
  process.env.DEFAULT_VIEWER_PASS = clave

  await request(app).get('/api/metrics/kpi').expect(401)
  const entrada = await request(app).post('/api/auth/login').send({ username: 'viewer', password: clave })
  const sesion = bearer(entrada.body.data.token)

  const kpi = await request(app).get('/api/metrics/kpi?engine=mongodb').set(sesion).expect(200)
  expect(kpi.body.data.engine).toBe('mongodb')

  const detalle = await request(app).get('/api/mysql/detail').set(sesion).expect(200)
  expect(detalle.body.data.databases).toHaveLength(detalle.body.data.totalDatabases)

  const csv = await request(app)
    .post('/api/export')
    .set(sesion)
    .send({ format: 'csv', sections: ['overview'], engine: 'mysql', range: '24h' })
    .expect(200)
  expect(csv.text).toContain('totalConnections')

  const estado = await request(app).post('/api/auth/verify').set(sesion).expect(200)
  expect(estado.body.user.username).toBe('viewer')
})

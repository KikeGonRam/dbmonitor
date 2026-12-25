import request from 'supertest'
import app from '../../src/app'
import { bearer, tokenFor } from '../helpers'

const auth = bearer(tokenFor())

describe('GET /api/metrics/*', () => {
  it('kpi usa MySQL por defecto y MongoDB cuando se pide', async () => {
    const mysql = await request(app).get('/api/metrics/kpi').set(auth)
    const mongo = await request(app).get('/api/metrics/kpi?engine=mongodb').set(auth)
    expect(mysql.body.engine).toBe('mysql')
    expect(mongo.body.engine).toBe('mongodb')
    expect(mysql.body.data).toBeDefined()
  })

  it('un motor desconocido cae a MySQL en vez de fallar', async () => {
    const res = await request(app).get('/api/metrics/kpi?engine=oracle').set(auth)
    expect(res.status).toBe(200)
    expect(res.body.engine).toBe('mysql')
  })

  it.each(['performance', 'slow-queries', 'connections', 'storage', 'alerts'])(
    '%s responde con datos para ambos motores',
    async endpoint => {
      for (const engine of ['mysql', 'mongodb']) {
        const res = await request(app).get(`/api/metrics/${endpoint}?engine=${engine}`).set(auth)
        expect(res.status).toBe(200)
        expect(res.body.success).toBe(true)
        expect(res.body.data).toBeDefined()
      }
    },
  )

  it('performance acepta cada rango y descarta uno inválido', async () => {
    for (const range of ['1h', '6h', '24h', '7d', '30d', 'invalido']) {
      const res = await request(app).get(`/api/metrics/performance?range=${range}`).set(auth)
      expect(res.status).toBe(200)
    }
  })

  it('todas las rutas de métricas exigen autenticación', async () => {
    for (const endpoint of ['kpi', 'performance', 'slow-queries', 'connections', 'storage', 'alerts']) {
      const res = await request(app).get(`/api/metrics/${endpoint}`)
      expect(res.status).toBe(401)
    }
  })
})

describe('GET /api/mysql/detail y /api/mongo/detail', () => {
  it.each([
    ['mysql', 'mysql'],
    ['mongo', 'mongodb'],
  ])('%s/detail devuelve el detalle del motor', async (path, engine) => {
    const res = await request(app).get(`/api/${path}/detail`).set(auth)
    expect(res.status).toBe(200)
    expect(res.body.engine).toBe(engine)
    expect(res.body.data).toBeDefined()
  })

  it.each(['mysql', 'mongo'])('%s/detail exige autenticación', async path => {
    const res = await request(app).get(`/api/${path}/detail`)
    expect(res.status).toBe(401)
  })
})

describe('POST /api/export', () => {
  const body = {
    format: 'json',
    sections: ['overview', 'alerts'],
    engine: 'mysql',
    range: '1h',
  }

  it('exporta JSON como descarga con las secciones pedidas', async () => {
    const res = await request(app).post('/api/export').set(auth).send(body)
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('application/json')
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="dbmonitor-mysql-.*\.json"/)
    const payload = JSON.parse(res.text)
    expect(payload.engine).toBe('mysql')
    expect(payload.kpi).toBeDefined()
    expect(payload.alerts).toBeDefined()
    expect(payload.storage).toBeUndefined()
  })

  it('exporta todas las secciones disponibles', async () => {
    const sections = ['overview', 'performance', 'slowQueries', 'connections', 'storage', 'alerts']
    const res = await request(app).post('/api/export').set(auth).send({ ...body, sections, engine: 'mongodb' })
    const payload = JSON.parse(res.text)
    for (const key of ['kpi', 'performance', 'slowQueries', 'connections', 'storage', 'alerts']) {
      expect(payload[key]).toBeDefined()
    }
  })

  it('exporta CSV con encabezado y una fila', async () => {
    const res = await request(app).post('/api/export').set(auth).send({ ...body, format: 'csv' })
    expect(res.status).toBe(200)
    expect(res.headers['content-type']).toContain('text/csv')
    const lines = res.text.split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[0].split(',').length).toBe(lines[1].split(',').length)
  })

  it('CSV sin la sección overview solo trae una cabecera genérica', async () => {
    const res = await request(app)
      .post('/api/export')
      .set(auth)
      .send({ ...body, format: 'csv', sections: ['alerts'] })
    expect(res.text.split('\n')[0]).toBe('section')
  })

  it.each([
    ['formato inválido', { format: 'xml' }],
    ['sin secciones', { sections: [] }],
    ['sección desconocida', { sections: ['secretos'] }],
    ['motor inválido', { engine: 'oracle' }],
    ['rango inválido', { range: '1y' }],
  ])('rechaza con 400: %s', async (_name, patch) => {
    const res = await request(app).post('/api/export').set(auth).send({ ...body, ...patch })
    expect(res.status).toBe(400)
  })

  it('exige autenticación', async () => {
    const res = await request(app).post('/api/export').send(body)
    expect(res.status).toBe(401)
  })
})

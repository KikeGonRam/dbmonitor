import bcrypt from 'bcryptjs'
import {
  MIN_SECRET_LENGTH,
  getJwtExpires,
  getJwtSecret,
  isProduction,
  loadUsers,
} from '../../src/config'

const env = (vars: Record<string, string>): NodeJS.ProcessEnv => vars as NodeJS.ProcessEnv
const SECRET_OK = 'x'.repeat(MIN_SECRET_LENGTH)

describe('getJwtSecret', () => {
  it('en producción falla si no hay JWT_SECRET', () => {
    expect(() => getJwtSecret(env({ NODE_ENV: 'production' }))).toThrow(/JWT_SECRET/)
  })

  it('en producción rechaza un secreto corto', () => {
    expect(() => getJwtSecret(env({ NODE_ENV: 'production', JWT_SECRET: 'corto' }))).toThrow(
      String(MIN_SECRET_LENGTH),
    )
  })

  it('en producción acepta un secreto largo', () => {
    expect(getJwtSecret(env({ NODE_ENV: 'production', JWT_SECRET: SECRET_OK }))).toBe(SECRET_OK)
  })

  it('fuera de producción usa el secreto definido', () => {
    expect(getJwtSecret(env({ JWT_SECRET: 'otro' }))).toBe('otro')
  })

  it('fuera de producción cae a un secreto de desarrollo estable', () => {
    const a = getJwtSecret(env({}))
    expect(a.length).toBeGreaterThanOrEqual(MIN_SECRET_LENGTH)
    expect(getJwtSecret(env({ NODE_ENV: 'test' }))).toBe(a)
  })
})

describe('getJwtExpires', () => {
  it('prefiere JWT_EXPIRES_IN, luego JWT_EXPIRES y por defecto 8h', () => {
    expect(getJwtExpires(env({ JWT_EXPIRES_IN: '1h', JWT_EXPIRES: '2h' }))).toBe('1h')
    expect(getJwtExpires(env({ JWT_EXPIRES: '2h' }))).toBe('2h')
    expect(getJwtExpires(env({}))).toBe('8h')
  })
})

describe('isProduction', () => {
  it('solo es verdadero con NODE_ENV=production', () => {
    expect(isProduction(env({ NODE_ENV: 'production' }))).toBe(true)
    expect(isProduction(env({ NODE_ENV: 'development' }))).toBe(false)
    expect(isProduction(env({}))).toBe(false)
  })
})

describe('loadUsers', () => {
  it('fuera de producción crea admin y viewer de demostración', () => {
    const users = loadUsers(env({}))
    expect(users.map(u => [u.username, u.role])).toEqual([
      ['admin', 'admin'],
      ['viewer', 'viewer'],
    ])
  })

  it('guarda solo hashes de bcrypt, nunca la contraseña', () => {
    const [admin] = loadUsers(env({ DEFAULT_ADMIN_PASS: 'una-clave-larga-123' }))
    expect(admin.passwordHash).not.toContain('una-clave-larga-123')
    expect(bcrypt.compareSync('una-clave-larga-123', admin.passwordHash)).toBe(true)
  })

  it('en producción no crea usuarios sin contraseña explícita', () => {
    expect(loadUsers(env({ NODE_ENV: 'production' }))).toEqual([])
  })

  it('en producción crea solo los usuarios con contraseña definida', () => {
    const users = loadUsers(env({ NODE_ENV: 'production', DEFAULT_ADMIN_PASS: 'clave-segura-9' }))
    expect(users).toHaveLength(1)
    expect(users[0].role).toBe('admin')
  })

  it('permite cambiar los nombres de usuario por entorno', () => {
    const users = loadUsers(env({ DEFAULT_ADMIN_USER: 'root', DEFAULT_VIEWER_USER: 'lector' }))
    expect(users.map(u => u.username)).toEqual(['root', 'lector'])
  })
})

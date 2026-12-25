import {
  cn,
  downloadBlob,
  formatBytes,
  formatDocSize,
  formatMb,
  formatMs,
  formatNumber,
  formatSeconds,
  formatTimestamp,
  formatUptime,
} from '@/utils/helpers'

describe('formatBytes (entrada en MB)', () => {
  it.each([
    [2048, '2.00 GB'],
    [1024, '1.00 GB'],
    [512, '512.0 MB'],
    [1, '1.0 MB'],
    [0.5, '512 KB'],
  ])('%p MB -> %p', (mb, esperado) => expect(formatBytes(mb)).toBe(esperado))
})

describe('formatNumber', () => {
  it.each([
    [999, '999'],
    [1_000, '1.0K'],
    [15_500, '15.5K'],
    [2_500_000, '2.5M'],
  ])('%p -> %p', (n, esperado) => expect(formatNumber(n)).toBe(esperado))
})

describe('formatMs', () => {
  it('formatMs cambia a segundos desde 1000 ms', () => {
    expect(formatMs(999)).toBe('999ms')
    expect(formatMs(2_500)).toBe('2.50s')
  })
})

describe('formatUptime', () => {
  it.each([
    [90_000, '1d 1h'],
    [7_200 + 300, '2h 5m'],
    [600, '10m'],
  ])('%p s -> %p', (s, esperado) => expect(formatUptime(s)).toBe(esperado))
})

describe('formatTimestamp', () => {
  it('da la hora en formato HH:MM:SS', () => {
    expect(formatTimestamp('2026-01-01T10:20:30Z')).toMatch(/\d{1,2}:\d{2}:\d{2}/)
  })
})

describe('cn', () => {
  it('une solo los valores verdaderos', () => {
    expect(cn('a', undefined, false, null, 'b')).toBe('a b')
    expect(cn()).toBe('')
  })
})

describe('downloadBlob', () => {
  it('crea un enlace temporal, lo pulsa y libera la URL', () => {
    const create = jest.fn(() => 'blob:prueba')
    const revoke = jest.fn()
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke })
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)

    downloadBlob('contenido', 'datos.csv', 'text/csv')

    expect(create).toHaveBeenCalledTimes(1)
    expect(click).toHaveBeenCalledTimes(1)
    expect(revoke).toHaveBeenCalledWith('blob:prueba')
    click.mockRestore()
  })
})

describe('formatMb, formatDocSize y formatSeconds', () => {
  it('formatMb no baja a KB y admite los decimales de GB', () => {
    expect(formatMb(0.5)).toBe('0.5 MB')
    expect(formatMb(1536)).toBe('1.50 GB')
    expect(formatMb(1536, 1)).toBe('1.5 GB')
  })

  it.each([
    [512, '512 B'],
    [2_048, '2.0 KB'],
    [3 * 1_048_576, '3.00 MB'],
  ])('formatDocSize(%p) -> %p', (bytes, esperado) => expect(formatDocSize(bytes)).toBe(esperado))

  it.each([
    [59, '59s'],
    [125, '2m 5s'],
    [7_260, '2h 1m'],
  ])('formatSeconds(%p) -> %p', (s, esperado) => expect(formatSeconds(s)).toBe(esperado))
})

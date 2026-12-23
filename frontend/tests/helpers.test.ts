import {
  clamp,
  cn,
  downloadBlob,
  formatBytes,
  formatDuration,
  formatMs,
  formatNumber,
  formatTimestamp,
  formatUptime,
  generateCSV,
  severityLevel,
  timeRangeToMs,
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

describe('formatDuration y formatMs', () => {
  it.each([
    [250, '250ms'],
    [1_500, '1.50s'],
    [90_000, '1.5m'],
  ])('formatDuration(%p) -> %p', (ms, esperado) => expect(formatDuration(ms)).toBe(esperado))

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

describe('timeRangeToMs', () => {
  it('devuelve milisegundos para cada rango', () => {
    expect(timeRangeToMs('1h')).toBe(3_600_000)
    expect(timeRangeToMs('6h')).toBe(6 * 3_600_000)
    expect(timeRangeToMs('24h')).toBe(86_400_000)
    expect(timeRangeToMs('7d')).toBe(7 * 86_400_000)
    expect(timeRangeToMs('30d')).toBe(30 * 86_400_000)
  })
})

describe('formatTimestamp', () => {
  it('da la hora en formato HH:MM:SS', () => {
    expect(formatTimestamp('2026-01-01T10:20:30Z')).toMatch(/\d{1,2}:\d{2}:\d{2}/)
  })
})

describe('clamp y severityLevel', () => {
  it('clamp limita al rango', () => {
    expect(clamp(5, 0, 10)).toBe(5)
    expect(clamp(-3, 0, 10)).toBe(0)
    expect(clamp(99, 0, 10)).toBe(10)
  })

  it('severityLevel usa umbrales de advertencia y crítico', () => {
    expect(severityLevel(10, 50, 90)).toBe('ok')
    expect(severityLevel(50, 50, 90)).toBe('warning')
    expect(severityLevel(90, 50, 90)).toBe('danger')
  })
})

describe('cn', () => {
  it('une solo los valores verdaderos', () => {
    expect(cn('a', undefined, false, null, 'b')).toBe('a b')
    expect(cn()).toBe('')
  })
})

describe('generateCSV', () => {
  it('genera encabezado y filas, y cita los textos', () => {
    const csv = generateCSV([{ a: 1, b: 'x,y' }, { a: 2, b: undefined }], ['a', 'b'])
    expect(csv).toBe('a,b\n1,"x,y"\n2,""')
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

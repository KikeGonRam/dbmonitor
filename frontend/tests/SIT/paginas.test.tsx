/**
 * Páginas con su hook de carga y sus componentes; solo se sustituye el cliente HTTP.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { MongoDetailResponse, MySqlDetailResponse, SlowQuery, DatabaseStorage } from '@shared/types'
import MongoPage from '@/pages/MongoPage'
import MySQLPage from '@/pages/MySQLPage'
import SlowQueriesPage from '@/pages/SlowQueriesPage'
import StoragePage from '@/pages/StoragePage'

jest.mock('@/services/api', () => ({
  fetchMysqlDetail: jest.fn(),
  fetchMongoDetail: jest.fn(),
  fetchSlowQueries: jest.fn(),
  fetchStorage: jest.fn(),
}))
const simulada = jest.requireMock<Record<string, jest.Mock>>('@/services/api')

const mysql = {
  version: '8.0.36', uptime: 90_000, totalDatabases: 2, totalTables: 3,
  databases: [
    {
      name: 'tienda', charset: 'utf8mb4', collation: 'utf8mb4_unicode_ci', sizeMb: 2048,
      tables: [
        { name: 'clientes', rows: 1500, dataSizeMb: 10, indexSizeMb: 5, engine: 'InnoDB', collation: 'utf8mb4_bin' },
        { name: 'ventas', rows: 90, dataSizeMb: 1536, indexSizeMb: 20, engine: 'MyISAM', collation: 'utf8mb4_bin' },
      ],
    },
    { name: 'vacia', charset: 'latin1', collation: 'latin1_bin', sizeMb: 0.5, tables: [] },
  ],
} as unknown as MySqlDetailResponse

const mongo = {
  version: '7.0.5', uptime: 90_000, totalDatabases: 2, totalCollections: 2,
  databases: [
    {
      name: 'pedidos', sizeMb: 300, collectionCount: 2,
      collections: [
        { name: 'lineas', documentCount: 2000, avgDocSizeBytes: 200_000, totalSizeMb: 40, indexes: 3, capped: false },
        { name: 'eventos', documentCount: 10, avgDocSizeBytes: 512, totalSizeMb: 1500, indexes: 1, capped: true },
      ],
    },
    { name: 'otra', sizeMb: 100, collectionCount: 0, collections: [] },
  ],
} as unknown as MongoDetailResponse

const consultas = [
  { id: 'a', query: 'SELECT * FROM ventas', user: 'app', database: 'tienda', durationMs: 6000, status: 'active', executedAt: '2026-01-02T03:04:05Z' },
  { id: 'b', query: 'DELETE FROM logs', user: 'root', database: 'tienda', durationMs: 1600, status: 'killed', executedAt: '2026-01-02T03:04:05Z' },
] as unknown as SlowQuery[]

const almacenes = [
  { name: 'pequena', sizeMb: 100, engine: 'mysql', tables: 4 },
  { name: 'grande', sizeMb: 4096, engine: 'mongodb', collections: 7 },
] as unknown as DatabaseStorage[]

beforeAll(() => {
  // recharts mide su contenedor y jsdom no trae ResizeObserver.
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

beforeEach(() => {
  Object.values(simulada).forEach(f => f.mockReset())
  jest.spyOn(console, 'error').mockImplementation(() => undefined)
  jest.spyOn(console, 'warn').mockImplementation(() => undefined)
})
afterEach(() => jest.restoreAllMocks())

const refrescar = () => act(async () => { window.dispatchEvent(new Event('dbm:refresh')) })
/** Orden en que aparecen unos textos dentro de la página. */
const orden = (...textos: string[]) =>
  screen.getAllByText((_, el) => textos.includes(el?.textContent ?? '') && el?.children.length === 0).map(e => e.textContent)

describe('MySQLPage', () => {
  it('muestra la primera base, ordena las tablas por datos y permite invertir el orden', async () => {
    simulada.fetchMysqlDetail.mockResolvedValue(mysql)
    render(<MySQLPage />)
    expect(await screen.findByText('v8.0.36')).toBeInTheDocument()
    expect(screen.getByText('charset: utf8mb4')).toBeInTheDocument()
    expect(orden('clientes', 'ventas')).toEqual(['ventas', 'clientes'])
    fireEvent.click(screen.getByRole('button', { name: 'Data' }))
    expect(orden('clientes', 'ventas')).toEqual(['clientes', 'ventas'])
  })

  it('despliega el detalle de una tabla y lo cierra', async () => {
    simulada.fetchMysqlDetail.mockResolvedValue(mysql)
    render(<MySQLPage />)
    fireEvent.click(await screen.findByText('clientes'))
    expect(screen.getByText('Index Ratio').nextSibling).toHaveTextContent('33%')
    fireEvent.click(screen.getByText('clientes'))
    expect(screen.queryByText('Index Ratio')).toBeNull()
  })

  it('conserva la base elegida al refrescar', async () => {
    simulada.fetchMysqlDetail.mockResolvedValue(mysql)
    render(<MySQLPage />)
    fireEvent.click(await screen.findByRole('button', { name: /vacia/ }))
    await refrescar()
    expect(simulada.fetchMysqlDetail).toHaveBeenCalledTimes(2)
    expect(screen.getByText('charset: latin1')).toBeInTheDocument()
    expect(screen.getByText('No tables')).toBeInTheDocument()
  })

  it('avisa si la API falla', async () => {
    simulada.fetchMysqlDetail.mockRejectedValue(new Error('caída'))
    render(<MySQLPage />)
    expect(await screen.findByText(/Could not load MySQL data/)).toBeInTheDocument()
  })
})

describe('MongoPage', () => {
  it('lista colecciones, marca las capped y despliega el detalle', async () => {
    simulada.fetchMongoDetail.mockResolvedValue(mongo)
    render(<MongoPage />)
    expect(await screen.findByText('Storage Distribution')).toBeInTheDocument()
    expect(orden('lineas', 'eventos')).toEqual(['eventos', 'lineas'])
    fireEvent.click(screen.getByText('eventos'))
    expect(screen.getByText(/circular buffer/)).toBeInTheDocument()
  })

  it('si un refresco falla conserva los datos y muestra el error', async () => {
    simulada.fetchMongoDetail.mockResolvedValueOnce(mongo).mockRejectedValueOnce(new Error('sin red'))
    render(<MongoPage />)
    await screen.findByText('lineas')
    await refrescar()
    expect(screen.getByText('Mongo detail request failed: sin red')).toBeInTheDocument()
    expect(screen.getByText('lineas')).toBeInTheDocument()
  })
})

describe('SlowQueriesPage', () => {
  it('filtra por texto, estado y duración, y limpia los filtros', async () => {
    simulada.fetchSlowQueries.mockResolvedValue(consultas)
    render(<SlowQueriesPage />)
    expect(await screen.findByText('2 / 2 queries')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '>5s' }))
    expect(screen.getByText('1 / 2 queries')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'killed' }))
    expect(screen.getByText('No results match the current filters.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    fireEvent.change(screen.getByLabelText('Search queries'), { target: { value: 'ROOT' } })
    expect(screen.getByText('1 / 2 queries')).toBeInTheDocument()
  })

  it('al pulsar una fila enseña la consulta completa', async () => {
    simulada.fetchSlowQueries.mockResolvedValue(consultas)
    render(<SlowQueriesPage />)
    fireEvent.click(await screen.findByText('SELECT * FROM ventas'))
    expect(screen.getByText('Full Query')).toBeInTheDocument()
  })

  it('muestra el mensaje de error de la API', async () => {
    simulada.fetchSlowQueries.mockRejectedValue(new Error('timeout'))
    render(<SlowQueriesPage />)
    expect(await screen.findByText('timeout')).toBeInTheDocument()
  })
})

describe('StoragePage', () => {
  it('resume, ordena por tamaño o nombre y busca', async () => {
    simulada.fetchStorage.mockResolvedValue(almacenes)
    render(<StoragePage />)
    const tabla = await screen.findByRole('table', { name: 'Storage by database' })
    const nombres = () => within(tabla).getAllByRole('row').slice(1).map(f => f.querySelector('td')?.textContent)
    expect(screen.getByText('Largest DB').parentElement).toHaveTextContent('4.00 GB')
    expect(nombres()).toEqual(['grande', 'pequena'])
    fireEvent.change(screen.getByLabelText('Search databases'), { target: { value: 'peq' } })
    expect(nombres()).toEqual(['pequena'])
    fireEvent.change(screen.getByLabelText('Search databases'), { target: { value: 'xyz' } })
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByText('2 databases')).toBeInTheDocument()
  })
})

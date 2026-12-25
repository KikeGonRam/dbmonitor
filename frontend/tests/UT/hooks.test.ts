import { act, renderHook, waitFor } from '@testing-library/react'
import { useRemoteData } from '@/hooks/useRemoteData'
import { useSelectedDatabase } from '@/hooks/useSelectedDatabase'
import { useSortedRows } from '@/hooks/useSortedRows'

describe('useRemoteData', () => {
  beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => undefined))
  afterEach(() => jest.restoreAllMocks())

  it('carga al montar, repite con dbm:refresh y deja de escuchar al desmontar', async () => {
    const fetcher = jest.fn().mockResolvedValueOnce(1).mockResolvedValue(2)
    const { result, unmount } = renderHook(() => useRemoteData<number>(fetcher, 0, 'fallo'))
    expect(result.current).toMatchObject({ data: 0, loading: true })
    await waitFor(() => expect(result.current).toMatchObject({ data: 1, loading: false }))
    await act(async () => { window.dispatchEvent(new Event('dbm:refresh')) })
    expect(result.current.data).toBe(2)
    unmount()
    window.dispatchEvent(new Event('dbm:refresh'))
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('usa el mensaje de respaldo si lo lanzado no es un Error', async () => {
    const fetcher = jest.fn().mockRejectedValue('texto')
    const { result } = renderHook(() => useRemoteData<number>(fetcher, 0, 'fallo'))
    await waitFor(() => expect(result.current.error).toBe('fallo'))
  })
})

describe('useSelectedDatabase', () => {
  it('empieza en la primera base y respeta la elegida', () => {
    const bases = [{ name: 'a' }, { name: 'b' }]
    const { result, rerender } = renderHook(({ dbs }) => useSelectedDatabase(dbs), {
      initialProps: { dbs: undefined as typeof bases | undefined },
    })
    expect(result.current.selected).toBeNull()
    rerender({ dbs: bases })
    expect(result.current.activeDb).toEqual({ name: 'a' })
    act(() => result.current.select('b'))
    rerender({ dbs: [...bases] })
    expect(result.current.selected).toBe('b')
  })
})

describe('useSortedRows', () => {
  it('ordena números, textos y booleanos, e invierte al repetir columna', () => {
    const filas = [{ n: 1, t: 'x', b: false }, { n: 3, t: 'a', b: true }]
    const { result } = renderHook(() => useSortedRows<(typeof filas)[0], 'n' | 't' | 'b'>(filas, 'n'))
    const n = () => result.current.sorted.map(f => f.n)
    expect(n()).toEqual([3, 1])
    act(() => result.current.toggleSort('n'))
    expect(n()).toEqual([1, 3])
    act(() => result.current.toggleSort('t'))
    expect(n()).toEqual([1, 3])
    act(() => result.current.toggleSort('b'))
    expect(n()).toEqual([3, 1])
  })
})

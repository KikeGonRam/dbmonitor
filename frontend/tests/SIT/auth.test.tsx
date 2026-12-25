import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { api } from '@/services/api'

jest.mock('@/services/api', () => ({ api: { post: jest.fn() } }))
const post = api.post as jest.Mock

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>

beforeEach(() => {
  localStorage.clear()
  post.mockReset()
})

describe('AuthProvider', () => {
  it('sin token guardado el usuario no está autenticado', () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.isAuth).toBe(false)
    expect(result.current.user).toBeNull()
  })

  it('recupera el token de localStorage al iniciar', () => {
    localStorage.setItem('dbm_token', 'abc')
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.isAuth).toBe(true)
    expect(result.current.token).toBe('abc')
  })

  it('login correcto guarda token y usuario', async () => {
    const user = { id: 'usr-001', username: 'admin', role: 'admin' }
    post.mockResolvedValue({ data: { data: { token: 'tok', user } } })
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.login({ username: 'admin', password: 'x' })
    })

    expect(post).toHaveBeenCalledWith('/auth/login', { username: 'admin', password: 'x' })
    expect(result.current.isAuth).toBe(true)
    expect(result.current.user).toEqual(user)
    expect(localStorage.getItem('dbm_token')).toBe('tok')
    expect(result.current.error).toBeNull()
  })

  it('login fallido muestra el error del servidor y relanza', async () => {
    post.mockRejectedValue({ response: { data: { error: 'Invalid credentials' } } })
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await expect(result.current.login({ username: 'a', password: 'b' })).rejects.toBeDefined()
    })

    expect(result.current.error).toBe('Invalid credentials')
    expect(result.current.isAuth).toBe(false)
    expect(localStorage.getItem('dbm_token')).toBeNull()
  })

  it('login fallido sin respuesta usa un mensaje genérico', async () => {
    post.mockRejectedValue(new Error('red caída'))
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(async () => {
      await expect(result.current.login({ username: 'a', password: 'b' })).rejects.toBeDefined()
    })
    expect(result.current.error).toBe('Credenciales inválidas')
  })

  it('logout borra la sesión', () => {
    localStorage.setItem('dbm_token', 'abc')
    const { result } = renderHook(() => useAuth(), { wrapper })
    act(() => result.current.logout())
    expect(result.current.isAuth).toBe(false)
    expect(localStorage.getItem('dbm_token')).toBeNull()
  })

  it('useAuth fuera del proveedor lanza un error claro', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/)
    spy.mockRestore()
  })
})

describe('ProtectedRoute', () => {
  const app = () =>
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/privado']}>
          <Routes>
            <Route path="/login" element={<p>pantalla de login</p>} />
            <Route
              path="/privado"
              element={
                <ProtectedRoute>
                  <p>contenido privado</p>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    )

  it('redirige a /login sin sesión', async () => {
    app()
    await waitFor(() => expect(screen.getByText('pantalla de login')).toBeInTheDocument())
    expect(screen.queryByText('contenido privado')).toBeNull()
  })

  it('muestra el contenido con sesión', () => {
    localStorage.setItem('dbm_token', 'abc')
    app()
    expect(screen.getByText('contenido privado')).toBeInTheDocument()
  })
})

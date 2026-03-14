import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState, useCallback } from 'react';
import { api } from '@/utils/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem('dbm_token'));
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const login = useCallback(async (req) => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await api.post('/auth/login', req);
            const { token: t, user: u } = res.data.data;
            setToken(t);
            setUser(u);
            localStorage.setItem('dbm_token', t);
        }
        catch (err) {
            setError(err.response?.data?.error ?? 'Credenciales inválidas');
            throw err;
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('dbm_token');
    }, []);
    return (_jsx(AuthContext.Provider, { value: {
            user, token, isAuth: !!token,
            isLoading, login, logout, error,
        }, children: children }));
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth must be inside AuthProvider');
    return ctx;
}

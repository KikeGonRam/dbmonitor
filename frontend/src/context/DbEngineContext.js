import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState } from 'react';
const DbEngineContext = createContext(null);
export function DbEngineProvider({ children }) {
    const [engine, setEngine] = useState('mysql');
    const [range, setRange] = useState('1h');
    return (_jsx(DbEngineContext.Provider, { value: { engine, setEngine, range, setRange }, children: children }));
}
export function useDbEngine() {
    const ctx = useContext(DbEngineContext);
    if (!ctx)
        throw new Error('useDbEngine must be inside DbEngineProvider');
    return ctx;
}

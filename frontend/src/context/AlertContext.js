import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useState } from 'react';
const AlertContext = createContext(null);
export function AlertProvider({ children }) {
    const [alerts, setAlerts] = useState([]);
    const activeCount = alerts.filter(a => a.status === 'active').length;
    return (_jsx(AlertContext.Provider, { value: { alerts, setAlerts, activeCount }, children: children }));
}
export function useAlerts() {
    const ctx = useContext(AlertContext);
    if (!ctx)
        throw new Error('useAlerts must be inside AlertProvider');
    return ctx;
}

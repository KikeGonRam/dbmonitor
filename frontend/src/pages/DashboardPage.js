import { jsx as _jsx } from "react/jsx-runtime";
import Layout from '@/components/layout/Layout';
// DashboardPage es simplemente el Layout con todas las rutas internas.
// Se mantiene separado de Layout para permitir wrappers de contexto
// adicionales en el futuro (e.g. WebSocket provider por sesión).
export default function DashboardPage() {
    return _jsx(Layout, {});
}

import type { ReactNode } from 'react'

/** Marco de tabla con cabecera; las filas las pone cada dominio. */
export default function DataTable({ label, headers, children }: { label: string; headers: string[]; children: ReactNode }) {
  return (
    <div className="rounded border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
      <div className="overflow-x-auto">
        <table className="w-full" role="table" aria-label={label}>
          <thead>
            <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
              {headers.map(h => (
                <th
                  key={h}
                  className="px-3 py-2 text-left text-[8px] tracking-[0.15em] uppercase font-bold"
                  style={{ color: 'var(--text-faint)' }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  )
}

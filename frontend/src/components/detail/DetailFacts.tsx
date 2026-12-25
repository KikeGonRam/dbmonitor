interface Props {
  facts: Array<{ label: string; value: string }>
  valueClass: string
}

/** Cuadros de cifras que aparecen al desplegar una fila. */
export default function DetailFacts({ facts, valueClass }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {facts.map(({ label, value }) => (
        <div key={label} className="bg-[#0a0e17] border border-[#1e2940] rounded p-3">
          <div className="text-[8px] tracking-[0.15em] text-[#3b5280] uppercase mb-1">{label}</div>
          <div className={`text-[11px] tracking-wider ${valueClass} font-bold truncate`}>{value}</div>
        </div>
      ))}
    </div>
  )
}

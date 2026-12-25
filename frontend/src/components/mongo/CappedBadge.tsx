export default function CappedBadge({ capped }: { capped: boolean }) {
  if (!capped) return <span className="text-[9px] text-[#1e2940]">—</span>
  return (
    <span className="text-[8px] tracking-widest uppercase font-bold px-1.5 py-0.5 rounded border
                     bg-[#1a0f00] text-[#f59e0b] border-[#3d2800]">
      capped
    </span>
  )
}

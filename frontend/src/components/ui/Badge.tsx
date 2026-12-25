import { memo } from 'react'

interface Props {
  text: string
  background: string
  color: string
}

export default memo(function Badge({ text, background, color }: Props) {
  return (
    <span
      className="px-1.5 py-0.5 rounded text-[8px] tracking-widest uppercase font-bold"
      style={{ background, color }}
    >
      {text}
    </span>
  )
})

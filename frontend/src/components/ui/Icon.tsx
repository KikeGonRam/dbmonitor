import type { ReactNode, SVGProps } from 'react'

/**
 * Iconos de la interfaz como SVG en línea.
 *
 * Se usan en lugar de emojis o caracteres Unicode: se ven igual en todos los sistemas,
 * heredan el color del texto (currentColor) y son ocultos para lectores de pantalla,
 * así que el texto que los acompaña debe describir la acción.
 */
export type IconName =
  | 'check'
  | 'ban'
  | 'target'
  | 'storage'
  | 'arrow-up'
  | 'arrow-down'
  | 'arrow-left'
  | 'chevron-up'
  | 'chevron-down'
  | 'retry'
  | 'dot'

const PATHS: Record<IconName, ReactNode> = {
  check: <path d="M5 12l5 5L20 7" />,
  ban: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
  storage: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  'arrow-up': <path d="M12 19V5M5 12l7-7 7 7" />,
  'arrow-down': <path d="M12 5v14M19 12l-7 7-7-7" />,
  'arrow-left': <path d="M19 12H5M12 19l-7-7 7-7" />,
  'chevron-up': <path d="M6 15l6-6 6 6" />,
  'chevron-down': <path d="M6 9l6 6 6-6" />,
  retry: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </>
  ),
  dot: <circle cx="12" cy="12" r="5" fill="currentColor" stroke="none" />,
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  /** Lado en píxeles (ancho y alto). */
  size?: number
}

export default function Icon({ name, size = 14, style, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-icon={name}
      style={{ display: 'inline-block', verticalAlign: '-0.15em', ...style }}
      {...rest}
    >
      {PATHS[name]}
    </svg>
  )
}

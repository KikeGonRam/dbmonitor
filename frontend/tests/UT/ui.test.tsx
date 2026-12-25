import { fireEvent, render, screen } from '@testing-library/react'
import EmptyState from '@/components/ui/EmptyState'
import Icon, { type IconName } from '@/components/ui/Icon'

const NOMBRES: IconName[] = [
  'check',
  'ban',
  'target',
  'storage',
  'arrow-up',
  'arrow-down',
  'arrow-left',
  'chevron-up',
  'chevron-down',
  'retry',
  'dot',
]

describe('Icon', () => {
  it.each(NOMBRES)('%s se dibuja como SVG oculto a lectores de pantalla', nombre => {
    const { container } = render(<Icon name={nombre} />)
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('data-icon', nombre)
    expect(svg?.children.length).toBeGreaterThan(0)
  })

  it('respeta el tamaño y hereda el color del texto', () => {
    const { container } = render(<Icon name="check" size={32} />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('width', '32')
    expect(svg).toHaveAttribute('height', '32')
    expect(svg).toHaveAttribute('stroke', 'currentColor')
  })
})

describe('EmptyState', () => {
  it('muestra título, mensaje y un icono por defecto (SVG, no texto)', () => {
    const { container } = render(<EmptyState title="Sin datos" message="Prueba otro filtro" />)
    expect(screen.getByText('Sin datos')).toBeInTheDocument()
    expect(screen.getByText('Prueba otro filtro')).toBeInTheDocument()
    expect(container.querySelector('svg[data-icon="target"]')).not.toBeNull()
  })

  it('acepta un icono propio', () => {
    const { container } = render(<EmptyState title="Vacío" icon={<Icon name="storage" />} />)
    expect(container.querySelector('svg[data-icon="storage"]')).not.toBeNull()
    expect(container.querySelector('svg[data-icon="target"]')).toBeNull()
  })

  it('ejecuta la acción al pulsar el botón', () => {
    const onClick = jest.fn()
    render(<EmptyState title="Vacío" action={{ label: 'Mostrar todo', onClick }} />)
    const boton = screen.getByRole('button', { name: 'Mostrar todo' })
    fireEvent.mouseEnter(boton)
    fireEvent.mouseLeave(boton)
    fireEvent.click(boton)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('no dibuja botón ni mensaje si no se piden', () => {
    render(<EmptyState title="Solo título" />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

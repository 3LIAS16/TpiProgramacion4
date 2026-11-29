import type { ButtonHTMLAttributes } from 'react'

type Variante = 'primario' | 'secundario' | 'peligro'

const estilos: Record<Variante, string> = {
  primario: 'bg-teal-700 text-white hover:bg-teal-800 disabled:bg-teal-700/50',
  secundario: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50',
  peligro: 'border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:opacity-50',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
}

export function Button({ variante = 'primario', className = '', type = 'button', ...resto }: ButtonProps) {
  return (
    <button
      type={type}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed ${estilos[variante]} ${className}`}
      {...resto}
    />
  )
}

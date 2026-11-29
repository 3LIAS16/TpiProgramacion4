import type { ReactNode } from 'react'

interface EstadoVacioProps {
  mensaje: string
  accion?: ReactNode
}

export function EstadoVacio({ mensaje, accion }: EstadoVacioProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-600">
      <p>{mensaje}</p>
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  )
}

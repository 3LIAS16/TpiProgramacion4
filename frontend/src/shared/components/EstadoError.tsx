import { Button } from '../ui/Button'

interface EstadoErrorProps {
  mensaje: string
  onReintentar: () => void
}

export function EstadoError({ mensaje, onReintentar }: EstadoErrorProps) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-6 py-12 text-center text-sm text-red-800">
      <p>{mensaje}</p>
      <Button variante="secundario" className="mt-4" onClick={onReintentar}>
        Reintentar
      </Button>
    </div>
  )
}

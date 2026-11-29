import { Card } from '../../../shared/ui/Card'

interface ResumenCardProps {
  titulo: string
  valor: string | number
}

export function ResumenCard({ titulo, valor }: ResumenCardProps) {
  return (
    <Card>
      <p className="text-sm text-slate-500">{titulo}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{valor}</p>
    </Card>
  )
}

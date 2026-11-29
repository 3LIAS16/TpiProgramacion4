import { Link } from 'react-router-dom'
import { Card } from '../../../shared/ui/Card'

export default function UnauthorizedPage() {
  return (
    <Card className="mx-auto max-w-md text-center">
      <h1 className="mb-2 text-xl font-semibold text-slate-900">Sin permiso</h1>
      <p className="mb-4 text-sm text-slate-600">No tenés permiso para ver esta pantalla.</p>
      <Link to="/" className="font-medium text-teal-700 hover:underline">
        Volver al inicio
      </Link>
    </Card>
  )
}

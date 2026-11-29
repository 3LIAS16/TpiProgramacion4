import { Link } from 'react-router-dom'
import { EstadoVacio } from '../../../shared/components/EstadoVacio'
import { Card } from '../../../shared/ui/Card'
import { formatoMoneda } from '../../../shared/utils/formato'
import { useCartStore } from '../../../store/cartStore'
import { CheckoutForm } from '../components/CheckoutForm'

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())

  if (items.length === 0) {
    return (
      <EstadoVacio
        mensaje="No hay productos en el carrito."
        accion={
          <Link to="/" className="font-medium text-teal-700 hover:underline">
            Ver el catálogo
          </Link>
        }
      />
    )
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <Card>
        <h1 className="mb-4 text-xl font-semibold text-slate-900">Confirmar pedido</h1>
        <CheckoutForm />
      </Card>
      <Card className="h-fit">
        <h2 className="mb-3 font-semibold text-slate-900">Resumen</h2>
        <ul className="divide-y divide-slate-100 text-sm">
          {items.map((i) => (
            <li key={i.producto_id} className="flex justify-between py-2">
              <span>
                {i.cantidad} × {i.nombre}
              </span>
              <span>{formatoMoneda(i.precio_unitario * i.cantidad)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-right text-lg font-semibold text-slate-900">Total: {formatoMoneda(total)}</p>
      </Card>
    </div>
  )
}

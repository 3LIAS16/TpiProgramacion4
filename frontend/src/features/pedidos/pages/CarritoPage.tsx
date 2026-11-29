import { Link } from 'react-router-dom'
import { EstadoVacio } from '../../../shared/components/EstadoVacio'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { formatoMoneda } from '../../../shared/utils/formato'
import { useCartStore } from '../../../store/cartStore'

export default function CarritoPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const cambiarCantidad = useCartStore((s) => s.cambiarCantidad)
  const quitar = useCartStore((s) => s.quitar)
  const vaciar = useCartStore((s) => s.vaciar)

  if (items.length === 0) {
    return (
      <EstadoVacio
        mensaje="Tu carrito está vacío."
        accion={
          <Link to="/" className="font-medium text-teal-700 hover:underline">
            Ver el catálogo
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Carrito</h1>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2 font-medium">Producto</th>
              <th className="px-3 py-2 font-medium">Precio</th>
              <th className="px-3 py-2 font-medium">Cantidad</th>
              <th className="px-3 py-2 font-medium">Subtotal</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.producto_id} className="border-t border-slate-100">
                <td className="px-3 py-2">{item.nombre}</td>
                <td className="px-3 py-2">{formatoMoneda(item.precio_unitario)}</td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Button
                      variante="secundario"
                      aria-label={`Quitar una unidad de ${item.nombre}`}
                      onClick={() => cambiarCantidad(item.producto_id, item.cantidad - 1)}
                    >
                      −
                    </Button>
                    <span className="w-6 text-center">{item.cantidad}</span>
                    <Button
                      variante="secundario"
                      aria-label={`Agregar una unidad de ${item.nombre}`}
                      onClick={() => cambiarCantidad(item.producto_id, item.cantidad + 1)}
                    >
                      +
                    </Button>
                  </div>
                </td>
                <td className="px-3 py-2">{formatoMoneda(item.precio_unitario * item.cantidad)}</td>
                <td className="px-3 py-2 text-right">
                  <Button variante="peligro" onClick={() => quitar(item.producto_id)}>
                    Quitar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-semibold text-slate-900">Total: {formatoMoneda(total)}</p>
        <div className="flex gap-2">
          <Button variante="secundario" onClick={vaciar}>
            Vaciar carrito
          </Button>
          <Link
            to="/checkout"
            className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-800"
          >
            Confirmar pedido
          </Link>
        </div>
      </Card>
    </div>
  )
}

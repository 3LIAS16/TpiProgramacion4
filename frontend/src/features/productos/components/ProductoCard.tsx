import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { formatoMoneda } from '../../../shared/utils/formato'
import { useCartStore } from '../../../store/cartStore'
import type { Producto } from '../types/producto'

export function ProductoCard({ producto }: { producto: Producto }) {
  const agregar = useCartStore((s) => s.agregar)
  const enCarrito = useCartStore((s) => s.items.find((i) => i.producto_id === producto.id)?.cantidad ?? 0)

  const sinStock = !producto.disponible || producto.stock <= 0
  const alLimite = enCarrito >= producto.stock

  return (
    <Card className="flex flex-col gap-3">
      <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-md bg-slate-100 text-3xl text-slate-400">
        <span aria-hidden="true">🍽</span>
        {producto.imagen_url && (
          <img
            src={producto.imagen_url}
            alt={producto.nombre}
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.hidden = true
            }}
          />
        )}
      </div>
      <div className="flex-1">
        <p className="text-xs text-teal-700">{producto.categoria.nombre}</p>
        <h3 className="font-semibold text-slate-900">{producto.nombre}</h3>
        {producto.descripcion && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{producto.descripcion}</p>}
      </div>
      <div className="flex items-center justify-between">
        <span className="font-semibold text-slate-900">{formatoMoneda(producto.precio_base)}</span>
        <span className="text-xs text-slate-500">{sinStock ? 'No disponible' : `Stock: ${producto.stock}`}</span>
      </div>
      <Button
        disabled={sinStock || alLimite}
        onClick={() =>
          agregar({ producto_id: producto.id, nombre: producto.nombre, precio_unitario: producto.precio_base })
        }
      >
        {sinStock ? 'Sin stock' : alLimite ? 'Máximo en carrito' : 'Agregar al carrito'}
      </Button>
    </Card>
  )
}

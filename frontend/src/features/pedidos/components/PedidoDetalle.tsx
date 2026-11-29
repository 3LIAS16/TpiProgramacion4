import { BadgeEstado } from '../../../shared/ui/BadgeEstado'
import { formatoFecha, formatoMoneda } from '../../../shared/utils/formato'
import type { Pedido } from '../types/pedido'

export function PedidoDetalle({ pedido }: { pedido: Pedido }) {
  return (
    <div className="space-y-4 text-sm">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-slate-500">Estado</dt>
        <dd>
          <BadgeEstado estado={pedido.estado} />
        </dd>
        <dt className="text-slate-500">Fecha</dt>
        <dd>{formatoFecha(pedido.created_at)}</dd>
        <dt className="text-slate-500">Dirección</dt>
        <dd>{pedido.direccion_entrega}</dd>
        <dt className="text-slate-500">Forma de pago</dt>
        <dd>{pedido.forma_pago === 'EFECTIVO' ? 'Efectivo' : 'Transferencia'}</dd>
        {pedido.notas && (
          <>
            <dt className="text-slate-500">Notas</dt>
            <dd>{pedido.notas}</dd>
          </>
        )}
      </dl>
      <table className="w-full text-left">
        <thead className="text-slate-600">
          <tr>
            <th className="py-1 font-medium">Producto</th>
            <th className="py-1 font-medium">Cant.</th>
            <th className="py-1 font-medium">Precio</th>
            <th className="py-1 text-right font-medium">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {pedido.items.map((i) => (
            <tr key={i.producto_id} className="border-t border-slate-100">
              <td className="py-1">{i.nombre_producto}</td>
              <td className="py-1">{i.cantidad}</td>
              <td className="py-1">{formatoMoneda(i.precio_unitario)}</td>
              <td className="py-1 text-right">{formatoMoneda(i.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-right text-base font-semibold text-slate-900">Total: {formatoMoneda(pedido.total)}</p>
    </div>
  )
}

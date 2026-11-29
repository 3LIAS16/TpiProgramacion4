import type { ReactNode } from 'react'
import { BadgeEstado } from '../../../shared/ui/BadgeEstado'
import { formatoFecha, formatoMoneda } from '../../../shared/utils/formato'
import type { Pedido } from '../types/pedido'

interface PedidosTableProps {
  pedidos: Pedido[]
  acciones: (pedido: Pedido) => ReactNode
}

export function PedidosTable({ pedidos, acciones }: PedidosTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-2 font-medium">#</th>
            <th className="px-3 py-2 font-medium">Fecha</th>
            <th className="px-3 py-2 font-medium">Estado</th>
            <th className="px-3 py-2 font-medium">Total</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {pedidos.map((p) => (
            <tr key={p.id} className="border-t border-slate-100">
              <td className="px-3 py-2">{p.id}</td>
              <td className="px-3 py-2">{formatoFecha(p.created_at)}</td>
              <td className="px-3 py-2">
                <BadgeEstado estado={p.estado} />
              </td>
              <td className="px-3 py-2">{formatoMoneda(p.total)}</td>
              <td className="px-3 py-2">
                <div className="flex justify-end gap-2">{acciones(p)}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

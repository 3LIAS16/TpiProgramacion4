import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { handleApiError } from '../../../shared/api/handleApiError'
import { DataTable } from '../../../shared/components/DataTable'
import { EstadoError } from '../../../shared/components/EstadoError'
import { EstadoVacio } from '../../../shared/components/EstadoVacio'
import { Cargando } from '../../../shared/components/Skeleton'
import { Alerta } from '../../../shared/ui/Alerta'
import { BadgeEstado } from '../../../shared/ui/BadgeEstado'
import { Button } from '../../../shared/ui/Button'
import { Modal } from '../../../shared/ui/Modal'
import { formatoFecha, formatoMoneda } from '../../../shared/utils/formato'
import { PedidoDetalle } from '../components/PedidoDetalle'
import { useCambiarEstadoPedido, usePedidos } from '../hooks/usePedidos'
import { ESTADOS_PEDIDO, TRANSICIONES } from '../types/pedido'
import type { EstadoPedido, Pedido } from '../types/pedido'

const ETIQUETA_ACCION: Record<EstadoPedido, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'Preparar',
  ENTREGADO: 'Entregar',
  CANCELADO: 'Cancelar',
}

export default function AdminPedidosPage() {
  const [estado, setEstado] = useState<EstadoPedido | undefined>(undefined)
  const [detalleId, setDetalleId] = useState<number | null>(null)

  const pedidosQuery = usePedidos({ skip: 0, limit: 100, estado })
  const cambiar = useCambiarEstadoPedido()
  const { mutate: cambiarEstado, isPending } = cambiar

  const columnas = useMemo<ColumnDef<Pedido>[]>(
    () => [
      { accessorKey: 'id', header: '#' },
      { accessorKey: 'usuario_id', header: 'Usuario' },
      { id: 'fecha', header: 'Fecha', cell: ({ row }) => formatoFecha(row.original.created_at) },
      { id: 'estado', header: 'Estado', cell: ({ row }) => <BadgeEstado estado={row.original.estado} /> },
      { id: 'total', header: 'Total', cell: ({ row }) => formatoMoneda(row.original.total) },
      {
        id: 'acciones',
        header: '',
        cell: ({ row }) => {
          const p = row.original
          return (
            <div className="flex justify-end gap-2">
              <Button variante="secundario" onClick={() => setDetalleId(p.id)}>
                Detalle
              </Button>
              {TRANSICIONES[p.estado].map((destino) => (
                <Button
                  key={destino}
                  variante={destino === 'CANCELADO' ? 'peligro' : 'primario'}
                  disabled={isPending}
                  onClick={() => {
                    if (destino !== 'CANCELADO' || window.confirm(`¿Cancelar el pedido #${p.id}?`)) {
                      cambiarEstado({ id: p.id, estado: destino })
                    }
                  }}
                >
                  {ETIQUETA_ACCION[destino]}
                </Button>
              ))}
            </div>
          )
        },
      },
    ],
    [cambiarEstado, isPending],
  )

  const detalle = pedidosQuery.data?.items.find((p) => p.id === detalleId)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Pedidos</h1>
        <select
          aria-label="Filtrar por estado"
          value={estado ?? ''}
          onChange={(e) => setEstado(e.target.value ? (e.target.value as EstadoPedido) : undefined)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos los estados</option>
          {ESTADOS_PEDIDO.map((e) => (
            <option key={e} value={e}>
              {e.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>
      {cambiar.isError && <Alerta mensaje={handleApiError(cambiar.error)} />}

      {pedidosQuery.isPending ? (
        <Cargando mensaje="Cargando pedidos…" />
      ) : pedidosQuery.isError ? (
        <EstadoError mensaje={handleApiError(pedidosQuery.error)} onReintentar={() => pedidosQuery.refetch()} />
      ) : pedidosQuery.data.items.length === 0 ? (
        <EstadoVacio mensaje="No hay pedidos para mostrar." />
      ) : (
        <DataTable data={pedidosQuery.data.items} columns={columnas} />
      )}

      <Modal abierto={detalle !== undefined} titulo={`Pedido #${detalleId ?? ''}`} onCerrar={() => setDetalleId(null)}>
        {detalle && <PedidoDetalle pedido={detalle} />}
      </Modal>
    </div>
  )
}

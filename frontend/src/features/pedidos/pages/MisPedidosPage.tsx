import { useState } from 'react'
import { Link } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import { EstadoError } from '../../../shared/components/EstadoError'
import { EstadoVacio } from '../../../shared/components/EstadoVacio'
import { Paginacion } from '../../../shared/components/Paginacion'
import { Cargando } from '../../../shared/components/Skeleton'
import { Alerta } from '../../../shared/ui/Alerta'
import { Button } from '../../../shared/ui/Button'
import { Modal } from '../../../shared/ui/Modal'
import { PedidoDetalle } from '../components/PedidoDetalle'
import { PedidosTable } from '../components/PedidosTable'
import { useCancelarPedido, usePedidos } from '../hooks/usePedidos'

const LIMITE = 10

export default function MisPedidosPage() {
  const [pagina, setPagina] = useState(0)
  const [detalleId, setDetalleId] = useState<number | null>(null)

  const pedidosQuery = usePedidos({ skip: pagina * LIMITE, limit: LIMITE })
  const cancelar = useCancelarPedido()

  const detalle = pedidosQuery.data?.items.find((p) => p.id === detalleId)
  const totalPaginas = Math.ceil((pedidosQuery.data?.total ?? 0) / LIMITE)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Mis pedidos</h1>
      {cancelar.isError && <Alerta mensaje={handleApiError(cancelar.error)} />}

      {pedidosQuery.isPending ? (
        <Cargando mensaje="Cargando pedidos…" />
      ) : pedidosQuery.isError ? (
        <EstadoError mensaje={handleApiError(pedidosQuery.error)} onReintentar={() => pedidosQuery.refetch()} />
      ) : pedidosQuery.data.items.length === 0 ? (
        <EstadoVacio
          mensaje="Todavía no hiciste ningún pedido."
          accion={
            <Link to="/" className="font-medium text-teal-700 hover:underline">
              Ver el catálogo
            </Link>
          }
        />
      ) : (
        <>
          <PedidosTable
            pedidos={pedidosQuery.data.items}
            acciones={(p) => (
              <>
                <Button variante="secundario" onClick={() => setDetalleId(p.id)}>
                  Ver detalle
                </Button>
                {p.estado === 'PENDIENTE' && (
                  <Button
                    variante="peligro"
                    disabled={cancelar.isPending}
                    onClick={() => {
                      if (window.confirm(`¿Cancelar el pedido #${p.id}?`)) cancelar.mutate(p.id)
                    }}
                  >
                    Cancelar
                  </Button>
                )}
              </>
            )}
          />
          <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina} />
        </>
      )}

      <Modal abierto={detalle !== undefined} titulo={`Pedido #${detalleId ?? ''}`} onCerrar={() => setDetalleId(null)}>
        {detalle && <PedidoDetalle pedido={detalle} />}
      </Modal>
    </div>
  )
}

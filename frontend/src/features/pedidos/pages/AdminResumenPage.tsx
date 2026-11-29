import { handleApiError } from '../../../shared/api/handleApiError'
import { EstadoError } from '../../../shared/components/EstadoError'
import { Cargando } from '../../../shared/components/Skeleton'
import { formatoMoneda } from '../../../shared/utils/formato'
import { ResumenCard } from '../components/ResumenCard'
import { useResumenPedidos } from '../hooks/usePedidos'

export default function AdminResumenPage() {
  const resumenQuery = useResumenPedidos()

  if (resumenQuery.isPending) return <Cargando mensaje="Cargando resumen…" />
  if (resumenQuery.isError) {
    return <EstadoError mensaje={handleApiError(resumenQuery.error)} onReintentar={() => resumenQuery.refetch()} />
  }

  const r = resumenQuery.data
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Resumen</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ResumenCard titulo="Pendientes" valor={r.pendientes} />
        <ResumenCard titulo="En preparación" valor={r.en_preparacion} />
        <ResumenCard titulo="Entregados" valor={r.entregados} />
        <ResumenCard titulo="Cancelados" valor={r.cancelados} />
        <ResumenCard titulo="Pedidos de hoy" valor={r.pedidos_hoy} />
        <ResumenCard titulo="Ingresos (entregados)" valor={formatoMoneda(r.ingresos_entregados)} />
      </div>
    </div>
  )
}

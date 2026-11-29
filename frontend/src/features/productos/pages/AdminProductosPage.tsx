import { useMemo, useState } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { handleApiError } from '../../../shared/api/handleApiError'
import { DataTable } from '../../../shared/components/DataTable'
import { EstadoError } from '../../../shared/components/EstadoError'
import { EstadoVacio } from '../../../shared/components/EstadoVacio'
import { Cargando } from '../../../shared/components/Skeleton'
import { Alerta } from '../../../shared/ui/Alerta'
import { Button } from '../../../shared/ui/Button'
import { Modal } from '../../../shared/ui/Modal'
import { formatoMoneda } from '../../../shared/utils/formato'
import { useCategorias } from '../../categorias/hooks/useCategorias'
import { ProductoForm } from '../components/ProductoForm'
import { StockForm } from '../components/StockForm'
import {
  useActualizarProducto,
  useActualizarStock,
  useCrearProducto,
  useEliminarProducto,
  useProductos,
} from '../hooks/useProductos'
import type { Producto, ProductoCreate, ProductoStockUpdate } from '../types/producto'

const FILTROS = { skip: 0, limit: 100 }

export default function AdminProductosPage() {
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<Producto | null>(null)
  const [stockDe, setStockDe] = useState<Producto | null>(null)

  const productosQuery = useProductos(FILTROS)
  const categoriasQuery = useCategorias()
  const crear = useCrearProducto()
  const editar = useActualizarProducto()
  const cambiarStock = useActualizarStock()
  const eliminar = useEliminarProducto()
  const { mutate: eliminarProducto } = eliminar

  const cerrarFormulario = () => {
    setModalAbierto(false)
    setEditando(null)
    crear.reset()
    editar.reset()
  }

  const cerrarStock = () => {
    setStockDe(null)
    cambiarStock.reset()
  }

  const guardar = (datos: ProductoCreate) => {
    if (editando) editar.mutate({ id: editando.id, datos }, { onSuccess: cerrarFormulario })
    else crear.mutate(datos, { onSuccess: cerrarFormulario })
  }

  const guardarStock = (datos: ProductoStockUpdate) => {
    if (stockDe) cambiarStock.mutate({ id: stockDe.id, datos }, { onSuccess: cerrarStock })
  }

  const columnas = useMemo<ColumnDef<Producto>[]>(
    () => [
      { accessorKey: 'id', header: 'ID' },
      { accessorKey: 'nombre', header: 'Nombre' },
      { id: 'categoria', header: 'Categoría', cell: ({ row }) => row.original.categoria.nombre },
      { id: 'precio', header: 'Precio', cell: ({ row }) => formatoMoneda(row.original.precio_base) },
      { accessorKey: 'stock', header: 'Stock' },
      {
        id: 'disponible',
        header: 'Disponible',
        cell: ({ row }) => (
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
              row.original.disponible ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {row.original.disponible ? 'Sí' : 'No'}
          </span>
        ),
      },
      {
        id: 'acciones',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <Button variante="secundario" onClick={() => setStockDe(row.original)}>
              Stock
            </Button>
            <Button
              variante="secundario"
              onClick={() => {
                setEditando(row.original)
                setModalAbierto(true)
              }}
            >
              Editar
            </Button>
            <Button
              variante="peligro"
              onClick={() => {
                if (window.confirm(`¿Dar de baja el producto "${row.original.nombre}"?`)) {
                  eliminarProducto(row.original.id)
                }
              }}
            >
              Eliminar
            </Button>
          </div>
        ),
      },
    ],
    [eliminarProducto],
  )

  const errorForm = crear.isError ? handleApiError(crear.error) : editar.isError ? handleApiError(editar.error) : undefined

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Productos</h1>
        <Button onClick={() => setModalAbierto(true)}>Nuevo producto</Button>
      </div>
      {eliminar.isError && <Alerta mensaje={handleApiError(eliminar.error)} />}

      {productosQuery.isPending ? (
        <Cargando mensaje="Cargando productos…" />
      ) : productosQuery.isError ? (
        <EstadoError mensaje={handleApiError(productosQuery.error)} onReintentar={() => productosQuery.refetch()} />
      ) : productosQuery.data.items.length === 0 ? (
        <EstadoVacio mensaje="No hay productos todavía." />
      ) : (
        <DataTable data={productosQuery.data.items} columns={columnas} />
      )}

      <Modal abierto={modalAbierto} titulo={editando ? 'Editar producto' : 'Nuevo producto'} onCerrar={cerrarFormulario}>
        <ProductoForm
          inicial={editando}
          categorias={categoriasQuery.data ?? []}
          pendiente={crear.isPending || editar.isPending}
          error={errorForm}
          onGuardar={guardar}
          onCancelar={cerrarFormulario}
        />
      </Modal>

      <Modal abierto={stockDe !== null} titulo="Stock y disponibilidad" onCerrar={cerrarStock}>
        {stockDe && (
          <StockForm
            producto={stockDe}
            pendiente={cambiarStock.isPending}
            error={cambiarStock.isError ? handleApiError(cambiarStock.error) : undefined}
            onGuardar={guardarStock}
            onCancelar={cerrarStock}
          />
        )}
      </Modal>
    </div>
  )
}

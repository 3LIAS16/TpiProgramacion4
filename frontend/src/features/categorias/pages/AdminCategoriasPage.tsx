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
import { CategoriaForm } from '../components/CategoriaForm'
import {
  useActualizarCategoria,
  useCategorias,
  useCrearCategoria,
  useEliminarCategoria,
} from '../hooks/useCategorias'
import type { Categoria, CategoriaCreate } from '../types/categoria'

export default function AdminCategoriasPage() {
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<Categoria | null>(null)

  const categoriasQuery = useCategorias()
  const crear = useCrearCategoria()
  const editar = useActualizarCategoria()
  const eliminar = useEliminarCategoria()
  const { mutate: eliminarCategoria } = eliminar

  const cerrar = () => {
    setModalAbierto(false)
    setEditando(null)
    crear.reset()
    editar.reset()
  }

  const guardar = (datos: CategoriaCreate) => {
    if (editando) editar.mutate({ id: editando.id, datos }, { onSuccess: cerrar })
    else crear.mutate(datos, { onSuccess: cerrar })
  }

  const columnas = useMemo<ColumnDef<Categoria>[]>(
    () => [
      { accessorKey: 'id', header: 'ID' },
      { accessorKey: 'nombre', header: 'Nombre' },
      { id: 'descripcion', header: 'Descripción', cell: ({ row }) => row.original.descripcion ?? '—' },
      {
        id: 'acciones',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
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
                if (window.confirm(`¿Dar de baja la categoría "${row.original.nombre}"?`)) {
                  eliminarCategoria(row.original.id)
                }
              }}
            >
              Eliminar
            </Button>
          </div>
        ),
      },
    ],
    [eliminarCategoria],
  )

  const errorForm = crear.isError ? handleApiError(crear.error) : editar.isError ? handleApiError(editar.error) : undefined

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Categorías</h1>
        <Button onClick={() => setModalAbierto(true)}>Nueva categoría</Button>
      </div>
      {eliminar.isError && <Alerta mensaje={handleApiError(eliminar.error)} />}

      {categoriasQuery.isPending ? (
        <Cargando mensaje="Cargando categorías…" />
      ) : categoriasQuery.isError ? (
        <EstadoError mensaje={handleApiError(categoriasQuery.error)} onReintentar={() => categoriasQuery.refetch()} />
      ) : categoriasQuery.data.length === 0 ? (
        <EstadoVacio mensaje="No hay categorías todavía." />
      ) : (
        <DataTable data={categoriasQuery.data} columns={columnas} />
      )}

      <Modal abierto={modalAbierto} titulo={editando ? 'Editar categoría' : 'Nueva categoría'} onCerrar={cerrar}>
        <CategoriaForm
          inicial={editando}
          pendiente={crear.isPending || editar.isPending}
          error={errorForm}
          onGuardar={guardar}
          onCancelar={cerrar}
        />
      </Modal>
    </div>
  )
}

import { useState } from 'react'
import { handleApiError } from '../../../shared/api/handleApiError'
import { EstadoError } from '../../../shared/components/EstadoError'
import { EstadoVacio } from '../../../shared/components/EstadoVacio'
import { Paginacion } from '../../../shared/components/Paginacion'
import { Skeleton } from '../../../shared/components/Skeleton'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { useCategorias } from '../../categorias/hooks/useCategorias'
import { ProductoCard } from '../components/ProductoCard'
import { useProductos } from '../hooks/useProductos'
import type { FiltrosProductos } from '../types/producto'

const LIMITE = 8

const grilla = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'

export default function CatalogoPage() {
  const [pagina, setPagina] = useState(0)
  const [texto, setTexto] = useState('')
  const [search, setSearch] = useState('')
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)

  const filtros: FiltrosProductos = {
    skip: pagina * LIMITE,
    limit: LIMITE,
    search: search || undefined,
    categoria_id: categoriaId,
  }
  const productosQuery = useProductos(filtros)
  const categoriasQuery = useCategorias()

  const buscar = () => {
    setSearch(texto.trim())
    setPagina(0)
  }

  const limpiar = () => {
    setTexto('')
    setSearch('')
    setCategoriaId(undefined)
    setPagina(0)
  }

  const totalPaginas = Math.ceil((productosQuery.data?.total ?? 0) / LIMITE)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Catálogo</h1>

      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          buscar()
        }}
      >
        <input
          type="search"
          aria-label="Buscar productos"
          placeholder="Buscar por nombre…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="min-w-56 flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <select
          aria-label="Filtrar por categoría"
          value={categoriaId ?? ''}
          onChange={(e) => {
            setCategoriaId(e.target.value ? Number(e.target.value) : undefined)
            setPagina(0)
          }}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Todas las categorías</option>
          {categoriasQuery.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <Button type="submit">Buscar</Button>
        <Button variante="secundario" onClick={limpiar}>
          Limpiar
        </Button>
      </form>

      {productosQuery.isPending ? (
        <div className={grilla} aria-busy="true">
          {Array.from({ length: LIMITE }, (_, i) => (
            <Card key={i} className="space-y-3">
              <Skeleton className="h-36" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-9" />
            </Card>
          ))}
        </div>
      ) : productosQuery.isError ? (
        <EstadoError mensaje={handleApiError(productosQuery.error)} onReintentar={() => productosQuery.refetch()} />
      ) : productosQuery.data.items.length === 0 ? (
        <EstadoVacio mensaje="No se encontraron productos con esos filtros." />
      ) : (
        <>
          <div className={`${grilla} ${productosQuery.isPlaceholderData ? 'opacity-60' : ''}`}>
            {productosQuery.data.items.map((p) => (
              <ProductoCard key={p.id} producto={p} />
            ))}
          </div>
          <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}

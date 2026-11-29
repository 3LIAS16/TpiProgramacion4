import { useMemo } from 'react'
import type { ColumnDef } from '@tanstack/react-table'
import { handleApiError } from '../../../shared/api/handleApiError'
import { DataTable } from '../../../shared/components/DataTable'
import { EstadoError } from '../../../shared/components/EstadoError'
import { EstadoVacio } from '../../../shared/components/EstadoVacio'
import { Cargando } from '../../../shared/components/Skeleton'
import { Alerta } from '../../../shared/ui/Alerta'
import { Button } from '../../../shared/ui/Button'
import { useAuthStore } from '../../../store/authStore'
import type { UserPublic } from '../../auth/types/auth'
import { useActivarUsuario, useDesactivarUsuario, useUsuarios } from '../hooks/useUsuarios'

export default function AdminUsuariosPage() {
  const usuarioSesion = useAuthStore((s) => s.usuario)
  const usuariosQuery = useUsuarios()
  const activar = useActivarUsuario()
  const desactivar = useDesactivarUsuario()
  const { mutate: activarUsuario } = activar
  const { mutate: desactivarUsuario } = desactivar
  const emailSesion = usuarioSesion?.email

  const columnas = useMemo<ColumnDef<UserPublic>[]>(
    () => [
      { accessorKey: 'username', header: 'Usuario' },
      { accessorKey: 'full_name', header: 'Nombre' },
      { accessorKey: 'email', header: 'Email' },
      { accessorKey: 'role', header: 'Rol' },
      {
        id: 'estado',
        header: 'Estado',
        cell: ({ row }) => (
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
              row.original.disabled ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
            }`}
          >
            {row.original.disabled ? 'Desactivado' : 'Activo'}
          </span>
        ),
      },
      {
        id: 'acciones',
        header: '',
        cell: ({ row }) => {
          const u = row.original
          return (
            <div className="flex justify-end">
              {u.disabled ? (
                <Button variante="secundario" onClick={() => activarUsuario(u.id)}>
                  Activar
                </Button>
              ) : (
                u.email !== emailSesion && (
                  <Button variante="peligro" onClick={() => desactivarUsuario(u.id)}>
                    Desactivar
                  </Button>
                )
              )}
            </div>
          )
        },
      },
    ],
    [activarUsuario, desactivarUsuario, emailSesion],
  )

  const errorMutacion = activar.isError ? activar.error : desactivar.isError ? desactivar.error : null

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-900">Usuarios</h1>
      {errorMutacion && <Alerta mensaje={handleApiError(errorMutacion)} />}

      {usuariosQuery.isPending ? (
        <Cargando mensaje="Cargando usuarios…" />
      ) : usuariosQuery.isError ? (
        <EstadoError mensaje={handleApiError(usuariosQuery.error)} onReintentar={() => usuariosQuery.refetch()} />
      ) : usuariosQuery.data.length === 0 ? (
        <EstadoVacio mensaje="No hay usuarios." />
      ) : (
        <DataTable data={usuariosQuery.data} columns={columnas} />
      )}
    </div>
  )
}

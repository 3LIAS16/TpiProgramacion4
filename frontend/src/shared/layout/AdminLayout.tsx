import { NavLink, Outlet } from 'react-router-dom'

const tabs = [
  { to: '/admin/resumen', texto: 'Resumen' },
  { to: '/admin/categorias', texto: 'Categorías' },
  { to: '/admin/productos', texto: 'Productos' },
  { to: '/admin/pedidos', texto: 'Pedidos' },
  { to: '/admin/usuarios', texto: 'Usuarios' },
]

export function AdminLayout() {
  return (
    <div>
      <nav aria-label="Panel de administración" className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map(({ to, texto }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `rounded-md px-3 py-1.5 text-sm font-medium ${
                isActive ? 'bg-teal-700 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            {texto}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}

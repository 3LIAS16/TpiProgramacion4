import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { loginRequest, logoutRequest, obtenerMe } from '../features/auth/api/auth'
import type { LoginCredentials, UsuarioSesion } from '../features/auth/types/auth'
import { queryClient } from '../shared/api/queryClient'

interface AuthState {
  usuario: UsuarioSesion | null
  cargando: boolean
  login: (credenciales: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
  limpiarSesion: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      cargando: true,

      login: async (credenciales) => {
        await loginRequest(credenciales)
        const { full_name, email, role } = await obtenerMe()
        set({ usuario: { full_name, email, role }, cargando: false })
      },

      logout: async () => {
        try {
          await logoutRequest()
        } finally {
          set({ usuario: null })
          queryClient.clear()
        }
      },

      checkSession: async () => {
        set({ cargando: true })
        try {
          const { full_name, email, role } = await obtenerMe()
          set({ usuario: { full_name, email, role }, cargando: false })
        } catch {
          set({ usuario: null, cargando: false })
        }
      },

      limpiarSesion: () => {
        set({ usuario: null })
        queryClient.clear()
      },
    }),
    {
      name: 'food-store-auth',
      partialize: (state) => ({ usuario: state.usuario }),
    },
  ),
)

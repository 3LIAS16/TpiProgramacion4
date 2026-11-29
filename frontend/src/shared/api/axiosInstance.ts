import axios from 'axios'
import { useAuthStore } from '../../store/authStore'

interface ErrorApi {
  detail?: unknown
}

export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

const RUTAS_SIN_LIMPIEZA = ['/auth/token', '/auth/me']

axiosInstance.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    if (axios.isAxiosError<ErrorApi>(error) && error.response) {
      const { status, data } = error.response
      const url = error.config?.url ?? ''
      const esRutaDeAuth = RUTAS_SIN_LIMPIEZA.some((ruta) => url.startsWith(ruta))
      const cuentaDesactivada = status === 400 && data?.detail === 'Cuenta de usuario desactivada'
      if ((status === 401 && !esRutaDeAuth) || cuentaDesactivada) {
        // ProtectedRoute redirige a /login al quedar sin usuario
        useAuthStore.getState().limpiarSesion()
      }
    }
    return Promise.reject(error)
  },
)

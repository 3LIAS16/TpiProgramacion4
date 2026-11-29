import axios from 'axios'

interface ErrorValidacion {
  msg?: string
}

interface ErrorApi {
  detail?: string | ErrorValidacion[]
}

/** Convierte el `detail` de la API (string o lista de 422) en un mensaje para la pantalla. */
export function handleApiError(error: unknown): string {
  if (axios.isAxiosError<ErrorApi>(error)) {
    if (!error.response) {
      return 'No se pudo conectar con el servidor. Revisá que el backend esté corriendo.'
    }
    const detail = error.response.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail.map((d) => d.msg ?? 'Dato inválido').join('. ')
    }
    return `El servidor respondió con el error ${error.response.status}`
  }
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado'
}

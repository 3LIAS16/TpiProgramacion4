/** Devuelve el primer error de validación de TanStack Form como texto. */
export function primerError(errores: unknown[]): string | undefined {
  const primero = errores.find((e) => typeof e === 'string')
  return typeof primero === 'string' ? primero : undefined
}

import { axiosInstance } from '../../../shared/api/axiosInstance'
import type { LoginCredentials, UserCreate, UserPublic } from '../types/auth'

export async function loginRequest({ username, password }: LoginCredentials): Promise<void> {
  const cuerpo = new URLSearchParams({ username, password }) // x-www-form-urlencoded, no JSON
  await axiosInstance.post('/auth/token', cuerpo)
}

export async function logoutRequest(): Promise<void> {
  await axiosInstance.post('/auth/logout')
}

export async function obtenerMe(): Promise<UserPublic> {
  const { data } = await axiosInstance.get<UserPublic>('/auth/me')
  return data
}

export async function registrarUsuario(datos: UserCreate): Promise<UserPublic> {
  const { data } = await axiosInstance.post<UserPublic>('/auth/register', datos)
  return data
}

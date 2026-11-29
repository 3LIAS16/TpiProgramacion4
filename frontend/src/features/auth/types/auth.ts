export type Rol = 'user' | 'admin'

export interface UserPublic {
  id: number
  username: string
  full_name: string
  email: string
  role: Rol
  disabled: boolean
  created_at: string
}

export interface UserCreate {
  username: string
  full_name: string
  email: string
  password: string
}

export interface LoginCredentials {
  username: string
  password: string
}

/** Lo único que se persiste de la sesión: nunca el token. */
export type UsuarioSesion = Pick<UserPublic, 'full_name' | 'email' | 'role'>

import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import { Alerta } from '../../../shared/ui/Alerta'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Input } from '../../../shared/ui/Input'
import { primerError } from '../../../shared/utils/primerError'
import { useAuthStore } from '../../../store/authStore'
import { registrarUsuario } from '../api/auth'
import type { UserCreate } from '../types/auth'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterPage() {
  const usuario = useAuthStore((s) => s.usuario)
  const login = useAuthStore((s) => s.login)

  const registrar = useMutation({
    mutationFn: async (datos: UserCreate) => {
      await registrarUsuario(datos)
      await login({ username: datos.username, password: datos.password })
    },
  })

  const form = useForm({
    defaultValues: { username: '', full_name: '', email: '', password: '', confirmar: '' },
    onSubmit: ({ value }) => {
      registrar.mutate({
        username: value.username.trim(),
        full_name: value.full_name.trim(),
        email: value.email.trim(),
        password: value.password,
      })
    },
  })

  if (usuario) return <Navigate to="/" replace />

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">Crear cuenta</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void form.handleSubmit()
        }}
      >
        <form.Field
          name="username"
          validators={{
            onChange: ({ value }) => {
              const largo = value.trim().length
              return largo >= 3 && largo <= 50 ? undefined : 'El usuario debe tener entre 3 y 50 caracteres'
            },
          }}
        >
          {(field) => (
            <Input
              label="Usuario"
              autoComplete="username"
              autoFocus
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={primerError(field.state.meta.errors)}
            />
          )}
        </form.Field>
        <form.Field
          name="full_name"
          validators={{ onChange: ({ value }) => (value.trim() ? undefined : 'Ingresá tu nombre completo') }}
        >
          {(field) => (
            <Input
              label="Nombre completo"
              autoComplete="name"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={primerError(field.state.meta.errors)}
            />
          )}
        </form.Field>
        <form.Field
          name="email"
          validators={{ onChange: ({ value }) => (EMAIL.test(value.trim()) ? undefined : 'Email inválido') }}
        >
          {(field) => (
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={primerError(field.state.meta.errors)}
            />
          )}
        </form.Field>
        <form.Field
          name="password"
          validators={{
            onChange: ({ value }) => (value.length >= 8 ? undefined : 'La contraseña debe tener al menos 8 caracteres'),
          }}
        >
          {(field) => (
            <Input
              label="Contraseña"
              type="password"
              autoComplete="new-password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={primerError(field.state.meta.errors)}
            />
          )}
        </form.Field>
        <form.Field
          name="confirmar"
          validators={{
            onChangeListenTo: ['password'],
            onChange: ({ value, fieldApi }) =>
              value === fieldApi.form.getFieldValue('password') ? undefined : 'Las contraseñas no coinciden',
          }}
        >
          {(field) => (
            <Input
              label="Repetir contraseña"
              type="password"
              autoComplete="new-password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={primerError(field.state.meta.errors)}
            />
          )}
        </form.Field>
        {registrar.isError && <Alerta mensaje={handleApiError(registrar.error)} />}
        <Button type="submit" className="w-full" disabled={registrar.isPending}>
          {registrar.isPending ? 'Creando cuenta…' : 'Registrarme'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        ¿Ya tenés cuenta?{' '}
        <Link to="/login" className="font-medium text-teal-700 hover:underline">
          Ingresá
        </Link>
      </p>
    </Card>
  )
}

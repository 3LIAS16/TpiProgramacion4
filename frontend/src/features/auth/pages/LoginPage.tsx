import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { handleApiError } from '../../../shared/api/handleApiError'
import { Alerta } from '../../../shared/ui/Alerta'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Input } from '../../../shared/ui/Input'
import { primerError } from '../../../shared/utils/primerError'
import { useAuthStore } from '../../../store/authStore'

interface EstadoLocation {
  from?: { pathname?: string }
}

export default function LoginPage() {
  const usuario = useAuthStore((s) => s.usuario)
  const login = useAuthStore((s) => s.login)
  const location = useLocation()
  const destino = (location.state as EstadoLocation | null)?.from?.pathname ?? '/'

  const ingresar = useMutation({ mutationFn: login })

  const form = useForm({
    defaultValues: { username: '', password: '' },
    onSubmit: ({ value }) => {
      ingresar.mutate({ username: value.username.trim(), password: value.password })
    },
  })

  if (usuario) return <Navigate to={destino} replace />

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">Ingresar</h1>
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
          validators={{ onChange: ({ value }) => (value.trim() ? undefined : 'Ingresá tu usuario') }}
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
          name="password"
          validators={{ onChange: ({ value }) => (value ? undefined : 'Ingresá tu contraseña') }}
        >
          {(field) => (
            <Input
              label="Contraseña"
              type="password"
              autoComplete="current-password"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={primerError(field.state.meta.errors)}
            />
          )}
        </form.Field>
        {ingresar.isError && <Alerta mensaje={handleApiError(ingresar.error)} />}
        <Button type="submit" className="w-full" disabled={ingresar.isPending}>
          {ingresar.isPending ? 'Ingresando…' : 'Ingresar'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        ¿No tenés cuenta?{' '}
        <Link to="/register" className="font-medium text-teal-700 hover:underline">
          Registrate
        </Link>
      </p>
    </Card>
  )
}

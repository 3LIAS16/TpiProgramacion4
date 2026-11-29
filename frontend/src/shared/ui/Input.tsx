import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const base =
  'w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:bg-slate-100'

const borde = (error?: string) => (error ? 'border-red-400' : 'border-slate-300')

interface CampoProps {
  id: string
  label: string
  error?: string
  children: ReactNode
}

function Campo({ id, label, error, children }: CampoProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

interface ExtraProps {
  label: string
  error?: string
}

export function Input({ label, error, className = '', ...resto }: ExtraProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Campo id={id} label={label} error={error}>
      <input id={id} className={`${base} ${borde(error)} ${className}`} {...resto} />
    </Campo>
  )
}

export function Textarea({
  label,
  error,
  className = '',
  ...resto
}: ExtraProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Campo id={id} label={label} error={error}>
      <textarea id={id} rows={3} className={`${base} ${borde(error)} ${className}`} {...resto} />
    </Campo>
  )
}

export function Select({ label, error, className = '', ...resto }: ExtraProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Campo id={id} label={label} error={error}>
      <select id={id} className={`${base} ${borde(error)} ${className}`} {...resto} />
    </Campo>
  )
}

export function Checkbox({ label, ...resto }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div className="flex items-center gap-2">
      <input id={id} type="checkbox" className="h-4 w-4 accent-teal-700" {...resto} />
      <label htmlFor={id} className="text-sm text-slate-700">
        {label}
      </label>
    </div>
  )
}

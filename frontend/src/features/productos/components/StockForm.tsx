import { useForm } from '@tanstack/react-form'
import { Alerta } from '../../../shared/ui/Alerta'
import { Button } from '../../../shared/ui/Button'
import { Checkbox, Input } from '../../../shared/ui/Input'
import { primerError } from '../../../shared/utils/primerError'
import type { Producto, ProductoStockUpdate } from '../types/producto'

interface StockFormProps {
  producto: Producto
  pendiente: boolean
  error?: string
  onGuardar: (datos: ProductoStockUpdate) => void
  onCancelar: () => void
}

export function StockForm({ producto, pendiente, error, onGuardar, onCancelar }: StockFormProps) {
  const form = useForm({
    defaultValues: { stock: String(producto.stock), disponible: producto.disponible },
    onSubmit: ({ value }) => onGuardar({ stock: Number(value.stock), disponible: value.disponible }),
  })

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <p className="text-sm text-slate-600">{producto.nombre}</p>
      <form.Field
        name="stock"
        validators={{
          onChange: ({ value }) => {
            const n = Number(value)
            return value.trim() !== '' && Number.isInteger(n) && n >= 0 ? undefined : 'Ingresá un stock entero mayor o igual a 0'
          },
        }}
      >
        {(field) => (
          <Input
            label="Stock"
            type="number"
            min="0"
            step="1"
            autoFocus
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            onBlur={field.handleBlur}
            error={primerError(field.state.meta.errors)}
          />
        )}
      </form.Field>
      <form.Field name="disponible">
        {(field) => (
          <Checkbox
            label="Disponible"
            checked={field.state.value}
            onChange={(e) => field.handleChange(e.target.checked)}
          />
        )}
      </form.Field>
      {error && <Alerta mensaje={error} />}
      <div className="flex justify-end gap-2">
        <Button variante="secundario" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" disabled={pendiente}>
          {pendiente ? 'Guardando…' : 'Guardar'}
        </Button>
      </div>
    </form>
  )
}

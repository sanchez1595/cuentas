'use client'

import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCreateDebt, useUpdateDebt } from '@/services/debts-service'
import type { Debt } from '@/types/finance'

const debtFormSchema = z.object({
  name: z.string().min(1, 'Nombre requerido'),
  principalAmount: z.number().positive('Debe ser mayor a 0'),
  annualInterestRate: z
    .number()
    .min(0, 'No puede ser negativa')
    .max(1, 'Usar formato decimal: 0.18 = 18%'),
  totalMonths: z.number().int().positive('Debe ser mayor a 0'),
  monthlyPayment: z.number().positive('Debe ser mayor a 0'),
  currentBalance: z.number().min(0, 'No puede ser negativo'),
})

type FormValues = z.infer<typeof debtFormSchema>

interface DebtFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  debt?: Debt
}

export function DebtForm({ open, onOpenChange, debt }: DebtFormProps) {
  const createMutation = useCreateDebt()
  const updateMutation = useUpdateDebt()

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(debtFormSchema) as any,
    defaultValues: debt
      ? {
          name: debt.name,
          principalAmount: debt.principalAmount,
          annualInterestRate: debt.annualInterestRate,
          totalMonths: debt.totalMonths,
          monthlyPayment: debt.monthlyPayment,
          currentBalance: debt.currentBalance,
        }
      : {
          name: '',
          principalAmount: 0,
          annualInterestRate: 0,
          totalMonths: 0,
          monthlyPayment: 0,
          currentBalance: 0,
        },
  })

  const onSubmit: SubmitHandler<FormValues> = (values) => {
    const input = { ...values, isActive: true, order: 0 }

    if (debt) {
      updateMutation.mutate(
        { id: debt.id, input },
        { onSuccess: () => onOpenChange(false) },
      )
    } else {
      createMutation.mutate(input, {
        onSuccess: () => {
          form.reset()
          onOpenChange(false)
        },
      })
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{debt ? 'Editar Deuda' : 'Nueva Deuda'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="debt-name">Nombre</Label>
            <Input
              id="debt-name"
              {...form.register('name')}
              placeholder="Ej: Tarjeta Bancolombia"
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="principalAmount">Monto Original</Label>
              <Input
                id="principalAmount"
                type="number"
                {...form.register('principalAmount', { valueAsNumber: true })}
              />
              {form.formState.errors.principalAmount && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.principalAmount.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="currentBalance">Saldo Actual</Label>
              <Input
                id="currentBalance"
                type="number"
                {...form.register('currentBalance', { valueAsNumber: true })}
              />
              {form.formState.errors.currentBalance && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.currentBalance.message}
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="annualInterestRate">Tasa Anual (decimal)</Label>
              <Input
                id="annualInterestRate"
                type="number"
                step="0.01"
                {...form.register('annualInterestRate', {
                  valueAsNumber: true,
                })}
                placeholder="0.18"
              />
              {form.formState.errors.annualInterestRate && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.annualInterestRate.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="totalMonths">Meses</Label>
              <Input
                id="totalMonths"
                type="number"
                {...form.register('totalMonths', { valueAsNumber: true })}
              />
              {form.formState.errors.totalMonths && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.totalMonths.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="monthlyPayment">Cuota Mensual</Label>
              <Input
                id="monthlyPayment"
                type="number"
                {...form.register('monthlyPayment', { valueAsNumber: true })}
              />
              {form.formState.errors.monthlyPayment && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.monthlyPayment.message}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Guardando...' : debt ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

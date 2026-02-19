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
import {
  useCreateSavingsGoal,
  useUpdateSavingsGoal,
} from '@/services/savings-goals-service'
import type { SavingsGoal } from '@/types/finance'

const savingsGoalFormSchema = z.object({
  name: z.string().min(1, 'Nombre requerido'),
  targetAmount: z.number().positive('Debe ser mayor a 0'),
  currentAmount: z.number().min(0, 'No puede ser negativo'),
  startDate: z.string().min(1, 'Fecha requerida'),
  endDate: z.string().min(1, 'Fecha requerida'),
})

type FormValues = z.infer<typeof savingsGoalFormSchema>

interface SavingsGoalFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal?: SavingsGoal
}

export function SavingsGoalForm({
  open,
  onOpenChange,
  goal,
}: SavingsGoalFormProps) {
  const createMutation = useCreateSavingsGoal()
  const updateMutation = useUpdateSavingsGoal()

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(savingsGoalFormSchema) as any,
    defaultValues: goal
      ? {
          name: goal.name,
          targetAmount: goal.targetAmount,
          currentAmount: goal.currentAmount,
          startDate: new Date(goal.startDate).toISOString().split('T')[0],
          endDate: new Date(goal.endDate).toISOString().split('T')[0],
        }
      : {
          name: '',
          targetAmount: 0,
          currentAmount: 0,
          startDate: new Date().toISOString().split('T')[0],
          endDate: '',
        },
  })

  const onSubmit: SubmitHandler<FormValues> = (values) => {
    const input = {
      name: values.name,
      targetAmount: values.targetAmount,
      currentAmount: values.currentAmount,
      startDate: new Date(values.startDate),
      endDate: new Date(values.endDate),
      isActive: true,
      order: 0,
    }

    if (goal) {
      updateMutation.mutate(
        { id: goal.id, input },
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
          <DialogTitle>
            {goal ? 'Editar Meta' : 'Nueva Meta de Ahorro'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              {...form.register('name')}
              placeholder="Ej: Fondo de emergencia"
            />
            {form.formState.errors.name && (
              <p className="mt-1 text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="targetAmount">Meta</Label>
              <Input
                id="targetAmount"
                type="number"
                {...form.register('targetAmount', { valueAsNumber: true })}
              />
              {form.formState.errors.targetAmount && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.targetAmount.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="currentAmount">Ahorrado</Label>
              <Input
                id="currentAmount"
                type="number"
                {...form.register('currentAmount', { valueAsNumber: true })}
              />
              {form.formState.errors.currentAmount && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.currentAmount.message}
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Fecha Inicio</Label>
              <Input
                id="startDate"
                type="date"
                {...form.register('startDate')}
              />
              {form.formState.errors.startDate && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.startDate.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="endDate">Fecha Limite</Label>
              <Input id="endDate" type="date" {...form.register('endDate')} />
              {form.formState.errors.endDate && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.endDate.message}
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
              {isPending ? 'Guardando...' : goal ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

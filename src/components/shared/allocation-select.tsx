'use client'

import { useState, useMemo } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { EditableCell } from '@/components/features/monthly/editable-cell'
import { formatCOP } from '@/hooks/use-currency'
import {
  useAllocations,
  useCreateAllocation,
  useUpdateAllocation,
  useDeleteAllocation,
} from '@/services/allocation-service'
import type { Income } from '@/types/finance'
import { toast } from 'sonner'

interface AllocationSelectProps {
  expenseId: string
  expenseType: 'fixed' | 'variable' | 'debt' | 'saving' | 'investment'
  expenseBudget: number
  incomes: Income[]
}

/** Calcula cuanto de un ingreso ya esta asignado en total (todas sus allocations) */
function getTotalAllocated(income: Income): number {
  return income.allocations?.reduce((sum, a) => sum + a.amount, 0) ?? 0
}

export function AllocationSelect({
  expenseId,
  expenseType,
  expenseBudget,
  incomes,
}: AllocationSelectProps) {
  const { data: allocResponse } = useAllocations({ expenseType, expenseId })
  const createMutation = useCreateAllocation()
  const updateMutation = useUpdateAllocation()
  const deleteMutation = useDeleteAllocation()
  const [addingIncomeId, setAddingIncomeId] = useState('')

  const allocations = allocResponse?.data ?? []
  const totalAssigned = allocations.reduce((sum, a) => sum + a.amount, 0)
  const remaining = expenseBudget - totalAssigned
  const usedIncomeIds = new Set(allocations.map((a) => a.incomeId))

  // Mapa de disponible por ingreso (amount - total asignado en TODAS sus allocations)
  const incomeAvailableMap = useMemo(() => {
    const map = new Map<string, number>()
    for (const income of incomes) {
      const totalAlloc = getTotalAllocated(income)
      map.set(income.id, income.amount - totalAlloc)
    }
    return map
  }, [incomes])

  // Solo mostrar ingresos no usados en este gasto Y que tengan fondos disponibles
  const availableIncomes = incomes.filter(
    (i) => !usedIncomeIds.has(i.id) && (incomeAvailableMap.get(i.id) ?? 0) > 0
  )

  const handleAdd = (incomeId: string) => {
    if (!incomeId) return
    const incomeAvailable = incomeAvailableMap.get(incomeId) ?? 0
    if (incomeAvailable <= 0) {
      toast.error('Este ingreso no tiene fondos disponibles')
      return
    }
    // Auto-amount: el minimo entre lo que falta del gasto y lo disponible del ingreso
    const autoAmount = Math.min(
      remaining > 0 ? remaining : 0,
      incomeAvailable
    )
    createMutation.mutate({
      incomeId,
      expenseType,
      expenseId,
      amount: autoAmount,
    })
    setAddingIncomeId('')
  }

  const handleUpdateAmount = (allocId: string, incomeId: string, amount: number) => {
    const income = incomes.find((i) => i.id === incomeId)
    if (!income) return

    // Lo disponible del ingreso + lo que ya tiene esta allocation (porque se va a reemplazar)
    const currentAlloc = allocations.find((a) => a.id === allocId)
    const currentAmount = currentAlloc?.amount ?? 0
    const totalAlloc = getTotalAllocated(income)
    const maxFromIncome = income.amount - totalAlloc + currentAmount

    if (amount > maxFromIncome) {
      toast.error(`Maximo disponible de ${income.name}: ${formatCOP(maxFromIncome)}`)
      updateMutation.mutate({ id: allocId, input: { amount: maxFromIncome } })
      return
    }
    updateMutation.mutate({ id: allocId, input: { amount } })
  }

  const handleDelete = (allocId: string) => {
    deleteMutation.mutate(allocId)
  }

  // Compact trigger display
  const triggerContent = () => {
    if (allocations.length === 0) {
      return <span className="text-muted-foreground">Se paga con...</span>
    }
    return (
      <div className="flex items-center gap-1 truncate">
        {allocations.map((alloc) => {
          const income = incomes.find((i) => i.id === alloc.incomeId)
          return (
            <div key={alloc.id} className="flex items-center gap-1">
              <div
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: income?.color ?? '#999' }}
              />
              <span className="truncate">{income?.name ?? '?'}</span>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-7 w-full justify-start text-xs font-normal"
        >
          {triggerContent()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3" align="start">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Presupuesto: {formatCOP(expenseBudget)}</span>
            <span className={remaining < 0 ? 'text-red-600' : remaining === 0 ? 'text-emerald-600' : ''}>
              Faltan: {formatCOP(remaining)}
            </span>
          </div>

          {/* Current allocations */}
          {allocations.length > 0 && (
            <div className="space-y-1.5">
              {allocations.map((alloc) => {
                const income = incomes.find((i) => i.id === alloc.incomeId)
                const totalAlloc = income ? getTotalAllocated(income) : 0
                const availableFromIncome = income
                  ? income.amount - totalAlloc + alloc.amount
                  : 0

                return (
                  <div key={alloc.id} className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: income?.color ?? '#999' }}
                      />
                      <span className="flex-1 truncate text-sm">{income?.name ?? '?'}</span>
                      <div className="w-28">
                        <EditableCell
                          value={alloc.amount}
                          onSave={(amount) => handleUpdateAmount(alloc.id, alloc.incomeId, amount)}
                          className="text-right text-xs"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(alloc.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="pl-4.5 text-[10px] text-muted-foreground">
                      Disponible: {formatCOP(availableFromIncome)}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Add new income source */}
          {availableIncomes.length > 0 && (
            <div className="flex items-center gap-2">
              <Plus className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <Select value={addingIncomeId} onValueChange={handleAdd}>
                <SelectTrigger className="h-7 text-xs">
                  <SelectValue placeholder="Agregar fuente..." />
                </SelectTrigger>
                <SelectContent>
                  {availableIncomes.map((income) => {
                    const available = incomeAvailableMap.get(income.id) ?? 0
                    return (
                      <SelectItem key={income.id} value={income.id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: income.color }}
                          />
                          {income.name}
                          <span className="text-muted-foreground">
                            (disp: {formatCOP(available)})
                          </span>
                        </div>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { formatCOP } from '@/hooks/use-currency'
import { useAllocations } from '@/services/allocation-service'
import { cn } from '@/lib/utils'
import type { Income } from '@/types/finance'

interface IncomeAllocationCardProps {
  income: Income
  expenseNames: Record<string, string>
  expenseBudgets: Record<string, number>
}

const typeLabels: Record<string, string> = {
  fixed: 'Fijo',
  variable: 'Variable',
  saving: 'Ahorro',
  investment: 'Inversion',
  debt: 'Deuda',
}

export function IncomeAllocationCard({ income, expenseNames, expenseBudgets }: IncomeAllocationCardProps) {
  const { data: response } = useAllocations({ incomeId: income.id })
  const allocations = response?.data ?? []

  const totalAllocated = allocations.reduce(
    (sum, a) => sum + (expenseBudgets[a.expenseId] ?? a.amount),
    0
  )
  const remaining = income.amount - totalAllocated
  const percentage = income.amount > 0 ? Math.min(100, (totalAllocated / income.amount) * 100) : 0

  return (
    <Card style={{ borderLeftColor: income.color, borderLeftWidth: '3px' }}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: income.color }} />
            <CardTitle className="text-base">{income.name}</CardTitle>
          </div>
          <span className="text-sm font-semibold">{formatCOP(income.amount)}</span>
        </div>
        <Progress value={percentage} className="mt-2 h-2" />
        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
          <span>
            Asignado: {formatCOP(totalAllocated)} ({percentage.toFixed(0)}%)
          </span>
          <span className={cn(remaining < 0 ? 'text-red-600' : 'text-emerald-600')}>
            Disponible: {formatCOP(remaining)}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {allocations.length === 0 ? (
          <p className="py-2 text-sm text-muted-foreground">Sin asignaciones</p>
        ) : (
          <div className="space-y-1">
            {allocations.map((alloc) => {
              const budget = expenseBudgets[alloc.expenseId] ?? alloc.amount
              return (
                <div
                  key={alloc.id}
                  className="flex items-center justify-between rounded px-2 py-1 text-sm hover:bg-muted"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {typeLabels[alloc.expenseType] ?? alloc.expenseType}
                    </Badge>
                    <span>{expenseNames[alloc.expenseId] ?? 'Sin nombre'}</span>
                  </div>
                  <span className="tabular-nums">{formatCOP(budget)}</span>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

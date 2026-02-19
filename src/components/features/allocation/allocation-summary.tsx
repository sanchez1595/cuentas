'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { formatCOP } from '@/hooks/use-currency'
import { cn } from '@/lib/utils'

interface AllocationSummaryProps {
  totalIncome: number
  totalAllocated: number
}

export function AllocationSummary({ totalIncome, totalAllocated }: AllocationSummaryProps) {
  const remaining = totalIncome - totalAllocated
  const percentage = totalIncome > 0 ? Math.min(100, (totalAllocated / totalIncome) * 100) : 0

  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-muted-foreground">Total Ingresos</p>
            <p className="text-xl font-bold text-emerald-600">{formatCOP(totalIncome)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Asignado</p>
            <p className="text-xl font-bold">{formatCOP(totalAllocated)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Por Asignar</p>
            <p
              className={cn(
                'text-xl font-bold',
                remaining >= 0 ? 'text-emerald-600' : 'text-red-600',
              )}
            >
              {formatCOP(remaining)}
            </p>
          </div>
        </div>
        <Progress value={percentage} className="mt-4 h-3" />
        <p className="mt-1 text-center text-xs text-muted-foreground">
          {percentage.toFixed(0)}% del ingreso asignado
        </p>
      </CardContent>
    </Card>
  )
}

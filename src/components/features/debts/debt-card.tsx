'use client'

import Link from 'next/link'
import { CreditCard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { formatCOP } from '@/hooks/use-currency'
import { calculateProgress } from '@/lib/calculations'
import type { Debt } from '@/types/finance'

interface DebtCardProps {
  debt: Debt
}

export function DebtCard({ debt }: DebtCardProps) {
  const paid = debt.principalAmount - debt.currentBalance
  const progress = calculateProgress(paid, debt.principalAmount)

  return (
    <Link href={`/deudas/${debt.id}`}>
      <Card
        className="transition-colors hover:bg-muted/50"
        style={{ borderLeftColor: '#EF4444', borderLeftWidth: '3px' }}
      >
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-red-500" />
              <CardTitle className="text-base">{debt.name}</CardTitle>
            </div>
            <Badge variant={debt.isActive ? 'destructive' : 'secondary'}>
              {debt.isActive ? 'Activa' : 'Pagada'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="h-2" />
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-muted-foreground">
              Saldo: {formatCOP(debt.currentBalance)}
            </span>
            <span className="font-medium">{progress.toFixed(0)}% pagado</span>
          </div>
          <div className="mt-1 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
            <span>Cuota: {formatCOP(debt.monthlyPayment)}</span>
            <span>
              Tasa: {(debt.annualInterestRate * 100).toFixed(1)}%
            </span>
            <span>{debt.totalMonths} meses</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

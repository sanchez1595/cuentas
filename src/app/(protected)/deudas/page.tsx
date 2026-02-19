'use client'

import { useState } from 'react'
import { CreditCard, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { DebtCard } from '@/components/features/debts/debt-card'
import { DebtForm } from '@/components/features/debts/debt-form'
import { EmptyState } from '@/components/shared/empty-state'
import { formatCOP } from '@/hooks/use-currency'
import { useDebts } from '@/services/debts-service'

export default function DeudasPage() {
  const { data: response, isLoading } = useDebts()
  const [showForm, setShowForm] = useState(false)

  const debts = response?.data ?? []
  const sortedDebts = [...debts].sort(
    (a, b) => a.currentBalance - b.currentBalance,
  )
  const totalDebt = debts.reduce((sum, d) => sum + d.currentBalance, 0)
  const totalMonthlyPayment = debts.reduce(
    (sum, d) => sum + d.monthlyPayment,
    0,
  )
  const activeCount = debts.filter((d) => d.isActive).length

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-red-500" />
          <h1 className="text-xl font-semibold">Deudas &mdash; Bola de Nieve</h1>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Deuda
        </Button>
      </div>

      {/* Summary */}
      {debts.length > 0 && (
        <Card>
          <CardContent className="flex gap-8 p-4">
            <div>
              <p className="text-sm text-muted-foreground">Deuda Total</p>
              <p className="text-xl font-bold text-red-600">
                {formatCOP(totalDebt)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Pago Mensual Total
              </p>
              <p className="text-xl font-bold">
                {formatCOP(totalMonthlyPayment)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Deudas Activas</p>
              <p className="text-xl font-bold">{activeCount}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Debt Cards - ordered by balance (snowball) */}
      {sortedDebts.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="Sin deudas registradas"
          description="Agrega tus deudas para usar el metodo bola de nieve."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sortedDebts.map((debt, i) => (
            <div key={debt.id} className="relative">
              {i === 0 && debt.isActive && (
                <div className="absolute -top-2 left-3 z-10 rounded bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
                  Prioridad #1
                </div>
              )}
              <DebtCard debt={debt} />
            </div>
          ))}
        </div>
      )}

      <DebtForm open={showForm} onOpenChange={setShowForm} />
    </div>
  )
}

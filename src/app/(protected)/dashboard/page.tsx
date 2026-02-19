'use client'

import {
  DollarSign,
  Receipt,
  PiggyBank,
  TrendingUp,
  Calendar,
} from 'lucide-react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCOP } from '@/hooks/use-currency'
import { useAppStore } from '@/stores/app-store'
import { useMonthlySummary } from '@/services/summary-service'
import { useSavingsGoals } from '@/services/savings-goals-service'
import { useDebts } from '@/services/debts-service'
import { MONTHS } from '@/lib/constants'
import { calculateProgress } from '@/lib/calculations'
import { cn } from '@/lib/utils'

export default function DashboardPage() {
  const { selectedYear: year, selectedMonth: month } = useAppStore()
  const { data: summaryRes, isLoading: summaryLoading } = useMonthlySummary(
    year,
    month,
  )
  const { data: goalsRes, isLoading: goalsLoading } = useSavingsGoals()
  const { data: debtsRes, isLoading: debtsLoading } = useDebts()

  const summary = summaryRes?.data
  const goals = goalsRes?.data ?? []
  const debts = debtsRes?.data ?? []

  const monthLabel = MONTHS[month - 1]?.label ?? ''
  const isLoading = summaryLoading || goalsLoading || debtsLoading

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-60" />
          <Skeleton className="h-60" />
        </div>
      </div>
    )
  }

  const totalExpenses =
    (summary?.totalFixedExpensesBudget ?? 0) +
    (summary?.totalVariableExpensesBudget ?? 0)
  const totalSavingsGoal = goals.reduce((s, g) => s + g.targetAmount, 0)
  const totalSaved = goals.reduce((s, g) => s + g.currentAmount, 0)
  const totalDebt = debts.reduce((s, d) => s + d.currentBalance, 0)
  const totalDebtOriginal = debts.reduce((s, d) => s + d.principalAmount, 0)

  const remainingBalance = summary?.remaining ?? 0

  const kpis = [
    {
      label: 'Ingresos del Mes',
      value: summary?.totalIncome ?? 0,
      icon: DollarSign,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      label: 'Gastos del Mes',
      value: totalExpenses,
      icon: Receipt,
      color: 'text-orange-600',
      bg: 'bg-orange-50 dark:bg-orange-950/30',
    },
    {
      label: 'Ahorro del Mes',
      value: summary?.totalSavingsBudget ?? 0,
      icon: PiggyBank,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      label: 'Balance',
      value: remainingBalance,
      icon: TrendingUp,
      color: remainingBalance >= 0 ? 'text-emerald-600' : 'text-red-600',
      bg:
        remainingBalance >= 0
          ? 'bg-emerald-50 dark:bg-emerald-950/30'
          : 'bg-red-50 dark:bg-red-950/30',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          Dashboard &mdash; {monthLabel} {year}
        </h1>
        <Button asChild variant="outline" size="sm">
          <Link href={`/mes/${year}/${month}`}>
            <Calendar className="mr-1 h-3.5 w-3.5" /> Ver Control Mensual
          </Link>
        </Button>
      </div>

      {/* Monthly KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {kpi.label}
                </span>
                <div className={cn('rounded-lg p-1.5', kpi.bg)}>
                  <kpi.icon className={cn('h-4 w-4', kpi.color)} />
                </div>
              </div>
              <p
                className={cn(
                  'mt-1 text-xl font-bold tabular-nums',
                  kpi.color,
                )}
              >
                {formatCOP(kpi.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Savings Progress */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Progreso de Ahorros</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/ahorros">Ver todo</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {goals.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Sin metas de ahorro
              </p>
            ) : (
              <div className="space-y-4">
                {goals.slice(0, 4).map((goal) => {
                  const pct = calculateProgress(
                    goal.currentAmount,
                    goal.targetAmount,
                  )
                  return (
                    <div key={goal.id}>
                      <div className="flex justify-between text-sm">
                        <span>{goal.name}</span>
                        <span className="text-muted-foreground">
                          {pct.toFixed(0)}%
                        </span>
                      </div>
                      <Progress value={pct} className="mt-1 h-2" />
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatCOP(goal.currentAmount)} /{' '}
                        {formatCOP(goal.targetAmount)}
                      </p>
                    </div>
                  )
                })}
                {totalSavingsGoal > 0 && (
                  <div className="border-t pt-2 text-sm">
                    <span className="text-muted-foreground">
                      Total ahorrado:{' '}
                    </span>
                    <span className="font-semibold text-blue-600">
                      {formatCOP(totalSaved)}
                    </span>
                    <span className="text-muted-foreground">
                      {' '}
                      de {formatCOP(totalSavingsGoal)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Debt Progress */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Progreso de Deudas</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/deudas">Ver todo</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {debts.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Sin deudas registradas
              </p>
            ) : (
              <div className="space-y-4">
                {debts.slice(0, 4).map((debt) => {
                  const paidAmt = debt.principalAmount - debt.currentBalance
                  const pct = calculateProgress(paidAmt, debt.principalAmount)
                  return (
                    <div key={debt.id}>
                      <div className="flex justify-between text-sm">
                        <span>{debt.name}</span>
                        <span className="text-muted-foreground">
                          {pct.toFixed(0)}% pagado
                        </span>
                      </div>
                      <Progress value={pct} className="mt-1 h-2" />
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Saldo: {formatCOP(debt.currentBalance)}
                      </p>
                    </div>
                  )
                })}
                {totalDebtOriginal > 0 && (
                  <div className="border-t pt-2 text-sm">
                    <span className="text-muted-foreground">
                      Deuda total actual:{' '}
                    </span>
                    <span className="font-semibold text-red-600">
                      {formatCOP(totalDebt)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

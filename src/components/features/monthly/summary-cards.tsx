'use client'

import { DollarSign, Receipt, PiggyBank, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCOP } from '@/hooks/use-currency'
import { useMonthlySummary } from '@/services/summary-service'
import { cn } from '@/lib/utils'

interface SummaryCardsProps {
  year: number
  month: number
}

export function SummaryCards({ year, month }: SummaryCardsProps) {
  const { data: response, isLoading } = useMonthlySummary(year, month)
  const summary = response?.data

  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="mb-2 h-4 w-24" />
              <Skeleton className="h-7 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const totalExpensesBudget =
    summary.totalFixedExpensesBudget + summary.totalVariableExpensesBudget

  const totalSavingsAndInvest =
    summary.totalSavingsBudget + summary.totalInvestments

  const balance =
    summary.totalIncome -
    totalExpensesBudget -
    totalSavingsAndInvest -
    summary.totalDebtPaymentsBudget

  const cards = [
    {
      label: 'Ingresos',
      value: summary.totalIncome,
      icon: DollarSign,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      label: 'Gastos',
      value: totalExpensesBudget,
      icon: Receipt,
      color: 'text-orange-600',
      bg: 'bg-orange-50 dark:bg-orange-950/30',
    },
    {
      label: 'Ahorro + Inversi\u00f3n',
      value: totalSavingsAndInvest,
      icon: PiggyBank,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      label: 'Balance',
      value: balance,
      icon: TrendingUp,
      color: balance >= 0 ? 'text-emerald-600' : 'text-red-600',
      bg:
        balance >= 0
          ? 'bg-emerald-50 dark:bg-emerald-950/30'
          : 'bg-red-50 dark:bg-red-950/30',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <div className={cn('rounded-lg p-1.5', card.bg)}>
                <card.icon className={cn('h-4 w-4', card.color)} />
              </div>
            </div>
            <p className={cn('mt-1 text-xl font-bold tabular-nums', card.color)}>
              {formatCOP(card.value)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

'use client'

import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCOP } from '@/hooks/use-currency'
import { MONTHS } from '@/lib/constants'
import { useAnnualSummary } from '@/services/annual-summary-service'
import { cn } from '@/lib/utils'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

const chartConfig = {
  totalIncome: { label: 'Ingresos', color: '#10B981' },
  totalExpenses: { label: 'Gastos', color: '#F97316' },
  totalSavings: { label: 'Ahorros', color: '#3B82F6' },
  totalInvestments: { label: 'Inversiones', color: '#8B5CF6' },
  totalDebt: { label: 'Deudas', color: '#EF4444' },
} satisfies ChartConfig

export default function ResumenAnualPage() {
  const params = useParams()
  const router = useRouter()
  const year = Number(params.year)

  const { data: response, isLoading } = useAnnualSummary(year)
  const summary = response?.data

  if (isNaN(year)) {
    router.replace(`/resumen/${new Date().getFullYear()}`)
    return null
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-80" />
      </div>
    )
  }

  const chartData =
    summary?.months.map((m) => ({
      name: MONTHS[m.month - 1]?.label.slice(0, 3) ?? '',
      totalIncome: m.totalIncome,
      totalExpenses: m.totalExpenses,
      totalSavings: m.totalSavings,
      totalInvestments: m.totalInvestments,
      totalDebt: m.totalDebt,
    })) ?? []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => router.push(`/resumen/${year - 1}`)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-xl font-semibold">Resumen Anual {year}</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => router.push(`/resumen/${year + 1}`)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {(
            [
              { label: 'Ingresos', value: summary.totals.totalIncome, color: 'text-emerald-600' },
              { label: 'Gastos', value: summary.totals.totalExpenses, color: 'text-orange-600' },
              { label: 'Ahorros', value: summary.totals.totalSavings, color: 'text-blue-600' },
              {
                label: 'Inversiones',
                value: summary.totals.totalInvestments,
                color: 'text-purple-600',
              },
              { label: 'Deudas', value: summary.totals.totalDebt, color: 'text-red-600' },
            ] as const
          ).map((kpi) => (
            <Card key={kpi.label}>
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">{kpi.label}</p>
                <p className={cn('text-lg font-bold tabular-nums', kpi.color)}>
                  {formatCOP(kpi.value)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Monthly Averages */}
      {summary && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Promedios Mensuales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {(
                [
                  {
                    label: 'Ingreso Promedio',
                    value: summary.averages.avgMonthlyIncome,
                    color: 'text-emerald-600',
                  },
                  {
                    label: 'Gasto Promedio',
                    value: summary.averages.avgMonthlyExpenses,
                    color: 'text-orange-600',
                  },
                  {
                    label: 'Ahorro Promedio',
                    value: summary.averages.avgMonthlySavings,
                    color: 'text-blue-600',
                  },
                  {
                    label: 'Inversion Promedio',
                    value: summary.averages.avgMonthlyInvestments,
                    color: 'text-purple-600',
                  },
                ] as const
              ).map((avg) => (
                <div key={avg.label}>
                  <p className="text-sm text-muted-foreground">{avg.label}</p>
                  <p className={cn('text-lg font-bold tabular-nums', avg.color)}>
                    {formatCOP(avg.value)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bar Chart: Income vs Expenses */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ingresos vs Gastos por Mes</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-80 w-full">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" className="text-xs" />
              <YAxis
                className="text-xs"
                tickFormatter={(v: number) => `${(v / 1000000).toFixed(1)}M`}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="totalIncome"
                fill="var(--color-totalIncome)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="totalExpenses"
                fill="var(--color-totalExpenses)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Bar Chart: Savings + Investments + Debt */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ahorro, Inversion y Deudas por Mes</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-80 w-full">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="name" className="text-xs" />
              <YAxis
                className="text-xs"
                tickFormatter={(v: number) => `${(v / 1000000).toFixed(1)}M`}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="totalSavings"
                fill="var(--color-totalSavings)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="totalInvestments"
                fill="var(--color-totalInvestments)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="totalDebt"
                fill="var(--color-totalDebt)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}

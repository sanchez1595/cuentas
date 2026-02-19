'use client'

import { useMemo } from 'react'
import { ArrowRightLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/app-store'
import { useIncomes } from '@/services/income-service'
import { useFixedExpenses } from '@/services/fixed-expenses-service'
import { useVariableExpenses } from '@/services/variable-expenses-service'
import { useMonthlySavings } from '@/services/monthly-savings-service'
import { useMonthlyInvestments } from '@/services/monthly-investments-service'
import { useMonthlyDebtPayments } from '@/services/monthly-debt-payments-service'
import { IncomeAllocationCard } from '@/components/features/allocation/income-allocation-card'
import { AllocationSummary } from '@/components/features/allocation/allocation-summary'
import { Skeleton } from '@/components/ui/skeleton'
import { MONTHS } from '@/lib/constants'

export default function AsignacionPage() {
  const { selectedYear: year, selectedMonth: month, setSelectedPeriod } = useAppStore()

  const goPrev = () => {
    if (month === 1) setSelectedPeriod(year - 1, 12)
    else setSelectedPeriod(year, month - 1)
  }

  const goNext = () => {
    if (month === 12) setSelectedPeriod(year + 1, 1)
    else setSelectedPeriod(year, month + 1)
  }
  const { data: incomesRes, isLoading } = useIncomes(year, month)
  const { data: fixedRes } = useFixedExpenses(year, month)
  const { data: variableRes } = useVariableExpenses(year, month)
  const { data: savingsRes } = useMonthlySavings(year, month)
  const { data: investmentsRes } = useMonthlyInvestments(year, month)
  const { data: debtsRes } = useMonthlyDebtPayments(year, month)

  const incomes = incomesRes?.data ?? []
  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0)

  // Build expense name and budget lookups: expenseId -> name / budget
  const { expenseNames, expenseBudgets } = useMemo(() => {
    const names: Record<string, string> = {}
    const budgets: Record<string, number> = {}
    for (const e of fixedRes?.data ?? []) { names[e.id] = e.name; budgets[e.id] = e.budget }
    for (const e of variableRes?.data ?? []) { names[e.id] = e.name; budgets[e.id] = e.budget }
    for (const s of savingsRes?.data ?? []) { names[s.id] = s.savingsGoal?.name ?? 'Meta de ahorro'; budgets[s.id] = s.budgetAmount }
    for (const i of investmentsRes?.data ?? []) { names[i.id] = i.name; budgets[i.id] = i.budget }
    for (const d of debtsRes?.data ?? []) { names[d.id] = d.debt?.name ?? 'Deuda'; budgets[d.id] = d.budgetAmount }
    return { expenseNames: names, expenseBudgets: budgets }
  }, [fixedRes, variableRes, savingsRes, investmentsRes, debtsRes])

  // Total egresos (all budgeted expenses)
  const totalAllocated = useMemo(() => {
    return Object.values(expenseBudgets).reduce((sum, v) => sum + v, 0)
  }, [expenseBudgets])

  const monthLabel = MONTHS.find((m) => m.value === month)?.label ?? ''

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ArrowRightLeft className="h-5 w-5 text-muted-foreground" />
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={goPrev}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold">
          Asignacion de Ingresos — {monthLabel} {year}
        </h1>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={goNext}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <AllocationSummary totalIncome={totalIncome} totalAllocated={totalAllocated} />

      <div className="grid gap-4 md:grid-cols-2">
        {incomes.map((income) => (
          <IncomeAllocationCard key={income.id} income={income} expenseNames={expenseNames} expenseBudgets={expenseBudgets} />
        ))}
      </div>

      {incomes.length === 0 && (
        <p className="py-8 text-center text-muted-foreground">
          No hay ingresos registrados para este mes.
        </p>
      )}
    </div>
  )
}

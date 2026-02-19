import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const year = parseInt(request.nextUrl.searchParams.get('year') ?? '')
    if (isNaN(year)) {
      return NextResponse.json({ error: 'year is required' }, { status: 400 })
    }

    // Fetch all records for the year
    const [incomes, fixedExpenses, variableExpenses, savings, investments, debtPayments] =
      await Promise.all([
        prisma.income.findMany({ where: { year, parentId: null }, select: { month: true, amount: true } }),
        prisma.fixedExpense.findMany({
          where: { year, parentId: null },
          select: { month: true, budget: true, actual: true },
        }),
        prisma.variableExpense.findMany({
          where: { year, parentId: null },
          select: { month: true, budget: true, actual: true },
        }),
        prisma.monthlySaving.findMany({
          where: { year, parentId: null },
          select: { month: true, budgetAmount: true, actualAmount: true },
        }),
        prisma.monthlyInvestment.findMany({
          where: { year, parentId: null },
          select: { month: true, budget: true },
        }),
        prisma.monthlyDebtPayment.findMany({
          where: { year },
          select: { month: true, budgetAmount: true, actualAmount: true },
        }),
      ])

    // Aggregate by month in JS (avoids groupBy compatibility issues with SQLite adapter)
    const months = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1

      const totalIncome = incomes
        .filter((r) => r.month === month)
        .reduce((s, r) => s + r.amount, 0)

      const fixedForMonth = fixedExpenses.filter((r) => r.month === month)
      const totalFixedBudget = fixedForMonth.reduce((s, r) => s + r.budget, 0)
      const totalFixedActual = fixedForMonth.reduce((s, r) => s + r.actual, 0)

      const varForMonth = variableExpenses.filter((r) => r.month === month)
      const totalVarBudget = varForMonth.reduce((s, r) => s + r.budget, 0)
      const totalVarActual = varForMonth.reduce((s, r) => s + r.actual, 0)

      const savForMonth = savings.filter((r) => r.month === month)
      const totalSavBudget = savForMonth.reduce((s, r) => s + r.budgetAmount, 0)
      const totalSavActual = savForMonth.reduce((s, r) => s + r.actualAmount, 0)

      const totalInv = investments
        .filter((r) => r.month === month)
        .reduce((s, r) => s + r.budget, 0)

      const debtForMonth = debtPayments.filter((r) => r.month === month)
      const totalDebtBudget = debtForMonth.reduce((s, r) => s + r.budgetAmount, 0)
      const totalDebtActual = debtForMonth.reduce((s, r) => s + r.actualAmount, 0)

      return {
        month,
        totalIncome,
        totalExpenses: totalFixedBudget + totalVarBudget,
        totalExpensesActual: totalFixedActual + totalVarActual,
        totalSavings: totalSavBudget,
        totalSavingsActual: totalSavActual,
        totalInvestments: totalInv,
        totalDebt: totalDebtBudget,
        totalDebtActual: totalDebtActual,
      }
    })

    const totals = months.reduce(
      (acc, m) => ({
        totalIncome: acc.totalIncome + m.totalIncome,
        totalExpenses: acc.totalExpenses + m.totalExpenses,
        totalSavings: acc.totalSavings + m.totalSavings,
        totalInvestments: acc.totalInvestments + m.totalInvestments,
        totalDebt: acc.totalDebt + m.totalDebt,
      }),
      { totalIncome: 0, totalExpenses: 0, totalSavings: 0, totalInvestments: 0, totalDebt: 0 },
    )

    const activeMonths = months.filter((m) => m.totalIncome > 0).length || 1

    return NextResponse.json({
      data: {
        year,
        months,
        totals,
        averages: {
          avgMonthlyIncome: totals.totalIncome / activeMonths,
          avgMonthlyExpenses: totals.totalExpenses / activeMonths,
          avgMonthlySavings: totals.totalSavings / activeMonths,
          avgMonthlyInvestments: totals.totalInvestments / activeMonths,
        },
      },
    })
  } catch (error) {
    console.error('Annual summary error:', error)
    return NextResponse.json({ error: 'Error al calcular resumen anual' }, { status: 500 })
  }
}

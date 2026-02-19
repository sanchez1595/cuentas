import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl
    const year = parseInt(searchParams.get('year') || '')
    const month = parseInt(searchParams.get('month') || '')
    if (isNaN(year) || isNaN(month)) {
      return NextResponse.json({ error: 'year and month are required' }, { status: 400 })
    }

    const where = { year, month }

    const [incomes, fixedExpenses, variableExpenses, savings, investments, debtPayments] =
      await Promise.all([
        prisma.income.findMany({ where: { ...where, parentId: null } }),
        prisma.fixedExpense.findMany({ where: { ...where, parentId: null } }),
        prisma.variableExpense.findMany({ where: { ...where, parentId: null } }),
        prisma.monthlySaving.findMany({ where: { ...where, parentId: null } }),
        prisma.monthlyInvestment.findMany({ where: { ...where, parentId: null } }),
        prisma.monthlyDebtPayment.findMany({ where }),
      ])

    const totalIncome = incomes.reduce((s, i) => s + i.amount, 0)
    const totalFixedBudget = fixedExpenses.reduce((s, e) => s + e.budget, 0)
    const totalFixedActual = fixedExpenses.reduce((s, e) => s + e.actual, 0)
    const totalVariableBudget = variableExpenses.reduce((s, e) => s + e.budget, 0)
    const totalVariableActual = variableExpenses.reduce((s, e) => s + e.actual, 0)
    const totalSavingsBudget = savings.reduce((s, e) => s + e.budgetAmount, 0)
    const totalSavingsActual = savings.reduce((s, e) => s + e.actualAmount, 0)
    const totalInvestments = investments.reduce((s, e) => s + e.budget, 0)
    const totalDebtBudget = debtPayments.reduce((s, e) => s + e.budgetAmount, 0)
    const totalDebtActual = debtPayments.reduce((s, e) => s + e.actualAmount, 0)

    const totalAllocated = totalFixedBudget + totalVariableBudget + totalSavingsBudget + totalInvestments + totalDebtBudget
    const remaining = totalIncome - totalAllocated

    return NextResponse.json({
      data: {
        year,
        month,
        totalIncome,
        totalFixedExpensesBudget: totalFixedBudget,
        totalFixedExpensesActual: totalFixedActual,
        totalVariableExpensesBudget: totalVariableBudget,
        totalVariableExpensesActual: totalVariableActual,
        totalSavingsBudget,
        totalSavingsActual,
        totalInvestments,
        totalDebtPaymentsBudget: totalDebtBudget,
        totalDebtPaymentsActual: totalDebtActual,
        totalAllocated,
        remaining,
      },
    })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

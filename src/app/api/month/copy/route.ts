import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    // Support both naming conventions
    const fromYear = body.fromYear ?? body.sourceYear
    const fromMonth = body.fromMonth ?? body.sourceMonth
    const toYear = body.toYear ?? body.targetYear
    const toMonth = body.toMonth ?? body.targetMonth
    const includeAmounts = body.includeAmounts ?? false

    if (!fromYear || !fromMonth || !toYear || !toMonth) {
      return NextResponse.json({ error: 'source and target year/month are required' }, { status: 400 })
    }

    const from = { year: fromYear, month: fromMonth }
    const to = { year: toYear, month: toMonth }

    const [incomes, fixedExpenses, variableExpenses, savings, investments, debtPayments] =
      await Promise.all([
        prisma.income.findMany({ where: from }),
        prisma.fixedExpense.findMany({ where: from }),
        prisma.variableExpense.findMany({ where: from }),
        prisma.monthlySaving.findMany({ where: from }),
        prisma.monthlyInvestment.findMany({ where: from }),
        prisma.monthlyDebtPayment.findMany({ where: from }),
      ])

    const results = await prisma.$transaction(async (tx) => {
      // Helper: BFS copy preserving hierarchy
      function groupByParent<T extends { id: string; parentId: string | null }>(items: T[]) {
        const roots = items.filter((i) => !i.parentId)
        const childrenByParent = new Map<string, T[]>()
        for (const item of items) {
          if (item.parentId) {
            const siblings = childrenByParent.get(item.parentId) ?? []
            siblings.push(item)
            childrenByParent.set(item.parentId, siblings)
          }
        }
        return { roots, childrenByParent }
      }

      // Copy incomes with hierarchy
      const incomeIdMap = new Map<string, string>()
      {
        const { roots, childrenByParent } = groupByParent(incomes)
        const queue = [...roots]
        while (queue.length > 0) {
          const current = queue.shift()!
          const newItem = await tx.income.create({
            data: {
              year: to.year,
              month: to.month,
              name: current.name,
              amount: includeAmounts ? current.amount : 0,
              color: current.color,
              isPaid: false,
              order: current.order,
              parentId: current.parentId ? (incomeIdMap.get(current.parentId) ?? null) : null,
            },
          })
          incomeIdMap.set(current.id, newItem.id)
          queue.push(...(childrenByParent.get(current.id) ?? []))
        }
      }

      // Copy fixed expenses with hierarchy
      const fixedIdMap = new Map<string, string>()
      {
        const { roots, childrenByParent } = groupByParent(fixedExpenses)
        const queue = [...roots]
        while (queue.length > 0) {
          const current = queue.shift()!
          const newItem = await tx.fixedExpense.create({
            data: {
              year: to.year,
              month: to.month,
              name: current.name,
              budget: includeAmounts ? current.budget : 0,
              actual: 0,
              type: current.type,
              category: current.category,
              isPaid: false,
              order: current.order,
              parentId: current.parentId ? (fixedIdMap.get(current.parentId) ?? null) : null,
            },
          })
          fixedIdMap.set(current.id, newItem.id)
          queue.push(...(childrenByParent.get(current.id) ?? []))
        }
      }

      // Copy variable expenses with hierarchy
      const varIdMap = new Map<string, string>()
      {
        const { roots, childrenByParent } = groupByParent(variableExpenses)
        const queue = [...roots]
        while (queue.length > 0) {
          const current = queue.shift()!
          const newItem = await tx.variableExpense.create({
            data: {
              year: to.year,
              month: to.month,
              name: current.name,
              budget: includeAmounts ? current.budget : 0,
              actual: 0,
              type: current.type,
              category: current.category,
              isPaid: false,
              order: current.order,
              parentId: current.parentId ? (varIdMap.get(current.parentId) ?? null) : null,
            },
          })
          varIdMap.set(current.id, newItem.id)
          queue.push(...(childrenByParent.get(current.id) ?? []))
        }
      }

      // Copy savings with hierarchy
      const savingsIdMap = new Map<string, string>()
      {
        const { roots, childrenByParent } = groupByParent(savings)
        const queue = [...roots]
        while (queue.length > 0) {
          const current = queue.shift()!
          const newItem = await tx.monthlySaving.create({
            data: {
              year: to.year,
              month: to.month,
              savingsGoalId: current.savingsGoalId,
              budgetAmount: includeAmounts ? current.budgetAmount : 0,
              actualAmount: 0,
              isPaid: false,
              order: current.order,
              parentId: current.parentId ? (savingsIdMap.get(current.parentId) ?? null) : null,
            },
          })
          savingsIdMap.set(current.id, newItem.id)
          queue.push(...(childrenByParent.get(current.id) ?? []))
        }
      }

      // Copy investments with hierarchy
      const investIdMap = new Map<string, string>()
      {
        const { roots, childrenByParent } = groupByParent(investments)
        const queue = [...roots]
        while (queue.length > 0) {
          const current = queue.shift()!
          const newItem = await tx.monthlyInvestment.create({
            data: {
              year: to.year,
              month: to.month,
              name: current.name,
              budget: includeAmounts ? current.budget : 0,
              isPaid: false,
              order: current.order,
              parentId: current.parentId ? (investIdMap.get(current.parentId) ?? null) : null,
            },
          })
          investIdMap.set(current.id, newItem.id)
          queue.push(...(childrenByParent.get(current.id) ?? []))
        }
      }

      // Copy debt payments (no hierarchy)
      const createdDebt = await Promise.all(
        debtPayments.map((d) =>
          tx.monthlyDebtPayment.create({
            data: {
              year: to.year,
              month: to.month,
              debtId: d.debtId,
              budgetAmount: includeAmounts ? d.budgetAmount : 0,
              actualAmount: 0,
              isPaid: false,
              order: d.order,
            },
          })
        )
      )

      return {
        incomes: incomeIdMap.size,
        fixedExpenses: fixedIdMap.size,
        variableExpenses: varIdMap.size,
        savings: savingsIdMap.size,
        investments: investIdMap.size,
        debtPayments: createdDebt.length,
      }
    })

    return NextResponse.json({ data: { copied: results, from, to } }, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

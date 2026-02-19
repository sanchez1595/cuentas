import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || 'file:./dev.db',
})

const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Seeding database...')

  // Clean existing data
  await prisma.incomeAllocation.deleteMany()
  await prisma.monthlySaving.deleteMany()
  await prisma.monthlyDebtPayment.deleteMany()
  await prisma.monthlyInvestment.deleteMany()
  await prisma.variableExpense.deleteMany()
  await prisma.fixedExpense.deleteMany()
  await prisma.income.deleteMany()
  await prisma.savingsGoal.deleteMany()
  await prisma.debt.deleteMany()
  await prisma.category.deleteMany()

  // =============================================
  // CATEGORIES
  // =============================================
  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Hogar', type: 'fixed', color: '#3B82F6', icon: 'Home', order: 0 } }),
    prisma.category.create({ data: { name: 'Suscripciones', type: 'fixed', color: '#8B5CF6', icon: 'CreditCard', order: 1 } }),
    prisma.category.create({ data: { name: 'Transporte', type: 'fixed', color: '#06B6D4', icon: 'Car', order: 2 } }),
    prisma.category.create({ data: { name: 'Salud', type: 'fixed', color: '#EF4444', icon: 'Heart', order: 3 } }),
    prisma.category.create({ data: { name: 'Alimentacion', type: 'variable', color: '#22C55E', icon: 'UtensilsCrossed', order: 4 } }),
    prisma.category.create({ data: { name: 'Entretenimiento', type: 'variable', color: '#EC4899', icon: 'Gamepad2', order: 5 } }),
    prisma.category.create({ data: { name: 'Personal', type: 'variable', color: '#14B8A6', icon: 'User', order: 6 } }),
    prisma.category.create({ data: { name: 'Mascotas', type: 'variable', color: '#A855F7', icon: 'PawPrint', order: 7 } }),
  ])
  console.log(`  ✓ ${categories.length} categories`)

  // =============================================
  // SAVINGS GOALS
  // =============================================
  const fondoEmergencia = await prisma.savingsGoal.create({
    data: {
      name: 'Fondo de Emergencia',
      targetAmount: 15000000,
      currentAmount: 6500000,
      startDate: new Date('2025-06-01'),
      endDate: new Date('2026-12-31'),
      isActive: true,
      order: 0,
    },
  })

  const vacaciones = await prisma.savingsGoal.create({
    data: {
      name: 'Vacaciones 2026',
      targetAmount: 5000000,
      currentAmount: 2200000,
      startDate: new Date('2025-10-01'),
      endDate: new Date('2026-07-31'),
      isActive: true,
      order: 1,
    },
  })

  const laptop = await prisma.savingsGoal.create({
    data: {
      name: 'MacBook Pro',
      targetAmount: 8000000,
      currentAmount: 3500000,
      startDate: new Date('2025-08-01'),
      endDate: new Date('2026-08-31'),
      isActive: true,
      order: 2,
    },
  })
  console.log('  ✓ 3 savings goals')

  // =============================================
  // DEBTS
  // =============================================
  const tarjetaBancolombia = await prisma.debt.create({
    data: {
      name: 'Tarjeta Bancolombia',
      principalAmount: 3500000,
      annualInterestRate: 0.28,
      totalMonths: 18,
      monthlyPayment: 250000,
      currentBalance: 2100000,
      isActive: true,
      order: 0,
    },
  })

  const creditoLibre = await prisma.debt.create({
    data: {
      name: 'Credito Libre Inversion',
      principalAmount: 10000000,
      annualInterestRate: 0.18,
      totalMonths: 36,
      monthlyPayment: 362000,
      currentBalance: 7200000,
      isActive: true,
      order: 1,
    },
  })
  console.log('  ✓ 2 debts')

  // =============================================
  // FEBRUARY 2026 DATA
  // =============================================
  const YEAR = 2026
  const MONTH = 2

  // --- Incomes ---
  const fira = await prisma.income.create({
    data: { year: YEAR, month: MONTH, name: 'FIRA', amount: 7600000, color: '#3B82F6', isPaid: true, order: 0 },
  })
  const freelance = await prisma.income.create({
    data: { year: YEAR, month: MONTH, name: 'Freelance', amount: 2500000, color: '#10B981', isPaid: false, order: 1 },
  })
  const prima = await prisma.income.create({
    data: { year: YEAR, month: MONTH, name: 'Bonificacion', amount: 1200000, color: '#F59E0B', isPaid: true, order: 2 },
  })
  console.log('  ✓ 3 incomes (Feb 2026)')

  // --- Fixed Expenses ---
  const fixedExpenses = await Promise.all([
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Arriendo', budget: 1800000, actual: 1800000, type: 'Necesidades', category: 'Hogar', isPaid: true, order: 0 } }),
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Servicios (Agua, Luz, Gas)', budget: 350000, actual: 320000, type: 'Necesidades', category: 'Hogar', isPaid: true, order: 1 } }),
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Internet + Celular', budget: 180000, actual: 180000, type: 'Necesidades', category: 'Suscripciones', isPaid: true, order: 2 } }),
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Administracion', budget: 250000, actual: 250000, type: 'Necesidades', category: 'Hogar', isPaid: true, order: 3 } }),
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Seguro Salud', budget: 200000, actual: 200000, type: 'Necesidades', category: 'Salud', isPaid: true, order: 4 } }),
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Netflix + Spotify + HBO', budget: 75000, actual: 75000, type: 'Deseos', category: 'Suscripciones', isPaid: true, order: 5 } }),
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Gimnasio', budget: 120000, actual: 120000, type: 'Deseos', category: 'Salud', isPaid: true, order: 6 } }),
    prisma.fixedExpense.create({ data: { year: YEAR, month: MONTH, name: 'Gasolina', budget: 300000, actual: 280000, type: 'Necesidades', category: 'Transporte', isPaid: true, order: 7 } }),
  ])
  console.log(`  ✓ ${fixedExpenses.length} fixed expenses (Feb 2026)`)

  // --- Variable Expenses ---
  const variableExpenses = await Promise.all([
    prisma.variableExpense.create({ data: { year: YEAR, month: MONTH, name: 'Mercado', budget: 800000, actual: 750000, type: 'Necesidades', category: 'Alimentacion', isPaid: true, order: 0 } }),
    prisma.variableExpense.create({ data: { year: YEAR, month: MONTH, name: 'Restaurantes', budget: 400000, actual: 350000, type: 'Deseos', category: 'Alimentacion', isPaid: false, order: 1 } }),
    prisma.variableExpense.create({ data: { year: YEAR, month: MONTH, name: 'Ropa', budget: 200000, actual: 0, type: 'Deseos', category: 'Personal', isPaid: false, order: 2 } }),
    prisma.variableExpense.create({ data: { year: YEAR, month: MONTH, name: 'Mascotas (Zeus)', budget: 150000, actual: 130000, type: 'Necesidades', category: 'Mascotas', isPaid: true, order: 3 } }),
    prisma.variableExpense.create({ data: { year: YEAR, month: MONTH, name: 'Salidas / Ocio', budget: 300000, actual: 220000, type: 'Deseos', category: 'Entretenimiento', isPaid: false, order: 4 } }),
    prisma.variableExpense.create({ data: { year: YEAR, month: MONTH, name: 'Uber / Transporte extra', budget: 100000, actual: 85000, type: 'Necesidades', category: 'Transporte', isPaid: false, order: 5 } }),
  ])
  console.log(`  ✓ ${variableExpenses.length} variable expenses (Feb 2026)`)

  // --- Monthly Savings ---
  await Promise.all([
    prisma.monthlySaving.create({ data: { year: YEAR, month: MONTH, savingsGoalId: fondoEmergencia.id, budgetAmount: 500000, actualAmount: 500000, isPaid: true, order: 0 } }),
    prisma.monthlySaving.create({ data: { year: YEAR, month: MONTH, savingsGoalId: vacaciones.id, budgetAmount: 400000, actualAmount: 400000, isPaid: true, order: 1 } }),
    prisma.monthlySaving.create({ data: { year: YEAR, month: MONTH, savingsGoalId: laptop.id, budgetAmount: 500000, actualAmount: 300000, isPaid: false, order: 2 } }),
  ])
  console.log('  ✓ 3 monthly savings (Feb 2026)')

  // --- Monthly Investments ---
  await Promise.all([
    prisma.monthlyInvestment.create({ data: { year: YEAR, month: MONTH, name: 'ETF S&P 500', budget: 500000, isPaid: true, order: 0 } }),
    prisma.monthlyInvestment.create({ data: { year: YEAR, month: MONTH, name: 'CDT Bancolombia', budget: 300000, isPaid: false, order: 1 } }),
  ])
  console.log('  ✓ 2 monthly investments (Feb 2026)')

  // --- Monthly Debt Payments ---
  await Promise.all([
    prisma.monthlyDebtPayment.create({ data: { year: YEAR, month: MONTH, debtId: tarjetaBancolombia.id, budgetAmount: 250000, actualAmount: 250000, isPaid: true, order: 0 } }),
    prisma.monthlyDebtPayment.create({ data: { year: YEAR, month: MONTH, debtId: creditoLibre.id, budgetAmount: 362000, actualAmount: 362000, isPaid: true, order: 1 } }),
  ])
  console.log('  ✓ 2 monthly debt payments (Feb 2026)')

  // --- Income Allocations (who pays what) ---
  await Promise.all([
    // FIRA pays most fixed expenses
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'fixed', expenseId: fixedExpenses[0]!.id, amount: 1800000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'fixed', expenseId: fixedExpenses[1]!.id, amount: 350000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'fixed', expenseId: fixedExpenses[2]!.id, amount: 180000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'fixed', expenseId: fixedExpenses[3]!.id, amount: 250000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'fixed', expenseId: fixedExpenses[4]!.id, amount: 200000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'fixed', expenseId: fixedExpenses[7]!.id, amount: 300000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'variable', expenseId: variableExpenses[0]!.id, amount: 800000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'debt', expenseId: tarjetaBancolombia.id, amount: 250000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: fira.id, expenseType: 'debt', expenseId: creditoLibre.id, amount: 362000 } }),
    // Freelance pays savings + investments
    prisma.incomeAllocation.create({ data: { incomeId: freelance.id, expenseType: 'saving', expenseId: fondoEmergencia.id, amount: 500000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: freelance.id, expenseType: 'saving', expenseId: vacaciones.id, amount: 400000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: freelance.id, expenseType: 'saving', expenseId: laptop.id, amount: 500000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: freelance.id, expenseType: 'investment', expenseId: 'etf-placeholder', amount: 500000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: freelance.id, expenseType: 'investment', expenseId: 'cdt-placeholder', amount: 300000 } }),
    // Bonificacion pays leisure
    prisma.incomeAllocation.create({ data: { incomeId: prima.id, expenseType: 'fixed', expenseId: fixedExpenses[5]!.id, amount: 75000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: prima.id, expenseType: 'fixed', expenseId: fixedExpenses[6]!.id, amount: 120000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: prima.id, expenseType: 'variable', expenseId: variableExpenses[1]!.id, amount: 400000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: prima.id, expenseType: 'variable', expenseId: variableExpenses[4]!.id, amount: 300000 } }),
    prisma.incomeAllocation.create({ data: { incomeId: prima.id, expenseType: 'variable', expenseId: variableExpenses[2]!.id, amount: 200000 } }),
  ])
  console.log('  ✓ 19 income allocations (Feb 2026)')

  // =============================================
  // JANUARY 2026 DATA (previous month for copy testing)
  // =============================================
  const JAN_MONTH = 1

  await prisma.income.createMany({
    data: [
      { year: YEAR, month: JAN_MONTH, name: 'FIRA', amount: 7600000, color: '#3B82F6', isPaid: true, order: 0 },
      { year: YEAR, month: JAN_MONTH, name: 'Freelance', amount: 2000000, color: '#10B981', isPaid: true, order: 1 },
    ],
  })

  await prisma.fixedExpense.createMany({
    data: [
      { year: YEAR, month: JAN_MONTH, name: 'Arriendo', budget: 1800000, actual: 1800000, type: 'Necesidades', category: 'Hogar', isPaid: true, order: 0 },
      { year: YEAR, month: JAN_MONTH, name: 'Servicios (Agua, Luz, Gas)', budget: 350000, actual: 340000, type: 'Necesidades', category: 'Hogar', isPaid: true, order: 1 },
      { year: YEAR, month: JAN_MONTH, name: 'Internet + Celular', budget: 180000, actual: 180000, type: 'Necesidades', category: 'Suscripciones', isPaid: true, order: 2 },
      { year: YEAR, month: JAN_MONTH, name: 'Administracion', budget: 250000, actual: 250000, type: 'Necesidades', category: 'Hogar', isPaid: true, order: 3 },
      { year: YEAR, month: JAN_MONTH, name: 'Seguro Salud', budget: 200000, actual: 200000, type: 'Necesidades', category: 'Salud', isPaid: true, order: 4 },
      { year: YEAR, month: JAN_MONTH, name: 'Netflix + Spotify + HBO', budget: 75000, actual: 75000, type: 'Deseos', category: 'Suscripciones', isPaid: true, order: 5 },
      { year: YEAR, month: JAN_MONTH, name: 'Gimnasio', budget: 120000, actual: 120000, type: 'Deseos', category: 'Salud', isPaid: true, order: 6 },
      { year: YEAR, month: JAN_MONTH, name: 'Gasolina', budget: 300000, actual: 310000, type: 'Necesidades', category: 'Transporte', isPaid: true, order: 7 },
    ],
  })

  await prisma.variableExpense.createMany({
    data: [
      { year: YEAR, month: JAN_MONTH, name: 'Mercado', budget: 800000, actual: 820000, type: 'Necesidades', category: 'Alimentacion', isPaid: true, order: 0 },
      { year: YEAR, month: JAN_MONTH, name: 'Restaurantes', budget: 350000, actual: 380000, type: 'Deseos', category: 'Alimentacion', isPaid: true, order: 1 },
      { year: YEAR, month: JAN_MONTH, name: 'Ropa', budget: 150000, actual: 150000, type: 'Deseos', category: 'Personal', isPaid: true, order: 2 },
      { year: YEAR, month: JAN_MONTH, name: 'Mascotas (Zeus)', budget: 150000, actual: 150000, type: 'Necesidades', category: 'Mascotas', isPaid: true, order: 3 },
      { year: YEAR, month: JAN_MONTH, name: 'Salidas / Ocio', budget: 250000, actual: 300000, type: 'Deseos', category: 'Entretenimiento', isPaid: true, order: 4 },
    ],
  })

  await Promise.all([
    prisma.monthlySaving.create({ data: { year: YEAR, month: JAN_MONTH, savingsGoalId: fondoEmergencia.id, budgetAmount: 500000, actualAmount: 500000, isPaid: true, order: 0 } }),
    prisma.monthlySaving.create({ data: { year: YEAR, month: JAN_MONTH, savingsGoalId: vacaciones.id, budgetAmount: 400000, actualAmount: 400000, isPaid: true, order: 1 } }),
    prisma.monthlySaving.create({ data: { year: YEAR, month: JAN_MONTH, savingsGoalId: laptop.id, budgetAmount: 500000, actualAmount: 500000, isPaid: true, order: 2 } }),
  ])

  await Promise.all([
    prisma.monthlyInvestment.create({ data: { year: YEAR, month: JAN_MONTH, name: 'ETF S&P 500', budget: 500000, isPaid: true, order: 0 } }),
    prisma.monthlyInvestment.create({ data: { year: YEAR, month: JAN_MONTH, name: 'CDT Bancolombia', budget: 300000, isPaid: true, order: 1 } }),
  ])

  await Promise.all([
    prisma.monthlyDebtPayment.create({ data: { year: YEAR, month: JAN_MONTH, debtId: tarjetaBancolombia.id, budgetAmount: 250000, actualAmount: 250000, isPaid: true, order: 0 } }),
    prisma.monthlyDebtPayment.create({ data: { year: YEAR, month: JAN_MONTH, debtId: creditoLibre.id, budgetAmount: 362000, actualAmount: 362000, isPaid: true, order: 1 } }),
  ])
  console.log('  ✓ January 2026 data seeded')

  console.log('\n✅ Seed complete!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

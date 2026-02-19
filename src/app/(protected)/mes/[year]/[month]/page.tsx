'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { MonthlyHeader } from '@/components/features/monthly/monthly-header'
import { SummaryCards } from '@/components/features/monthly/summary-cards'
import { IncomeSection } from '@/components/features/monthly/income-section'
import { FixedExpensesSection } from '@/components/features/monthly/fixed-expenses-section'
import { VariableExpensesSection } from '@/components/features/monthly/variable-expenses-section'
import { SavingsSection } from '@/components/features/monthly/savings-section'
import { InvestmentsSection } from '@/components/features/monthly/investments-section'
import { DebtsSection } from '@/components/features/monthly/debts-section'
import { CopyMonthDialog } from '@/components/features/monthly/copy-month-dialog'

export default function MonthlyControlPage() {
  const params = useParams()
  const router = useRouter()
  const [showCopyDialog, setShowCopyDialog] = useState(false)

  const year = Number(params.year)
  const month = Number(params.month)

  // Validate params
  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
    const now = new Date()
    router.replace(`/mes/${now.getFullYear()}/${now.getMonth() + 1}`)
    return null
  }

  const handleNavigate = (newYear: number, newMonth: number) => {
    router.push(`/mes/${newYear}/${newMonth}`)
  }

  return (
    <div className="-mx-4 -mt-4">
      <MonthlyHeader
        year={year}
        month={month}
        onNavigate={handleNavigate}
        onCopyMonth={() => setShowCopyDialog(true)}
      />

      <div className="space-y-4 p-4">
        <SummaryCards year={year} month={month} />

        <div className="grid gap-4 lg:grid-cols-2">
          <IncomeSection year={year} month={month} />
          <FixedExpensesSection year={year} month={month} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <VariableExpensesSection year={year} month={month} />
          <SavingsSection year={year} month={month} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <InvestmentsSection year={year} month={month} />
          <DebtsSection year={year} month={month} />
        </div>
      </div>

      <CopyMonthDialog
        open={showCopyDialog}
        onOpenChange={setShowCopyDialog}
        targetYear={year}
        targetMonth={month}
      />
    </div>
  )
}

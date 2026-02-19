'use client'

import { useState } from 'react'
import { PiggyBank, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { SavingsGoalCard } from '@/components/features/savings/savings-goal-card'
import { SavingsGoalForm } from '@/components/features/savings/savings-goal-form'
import { EmptyState } from '@/components/shared/empty-state'
import { useSavingsGoals } from '@/services/savings-goals-service'

export default function AhorrosPage() {
  const { data: response, isLoading } = useSavingsGoals()
  const [showForm, setShowForm] = useState(false)

  const goals = response?.data ?? []

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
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
          <PiggyBank className="h-5 w-5 text-blue-500" />
          <h1 className="text-xl font-semibold">Metas de Ahorro</h1>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Meta
        </Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="Sin metas de ahorro"
          description="Crea tu primera meta para empezar a ahorrar."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {goals.map((goal) => (
            <SavingsGoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      <SavingsGoalForm open={showForm} onOpenChange={setShowForm} />
    </div>
  )
}

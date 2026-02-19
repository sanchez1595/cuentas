'use client'

import Link from 'next/link'
import { PiggyBank } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { formatCOP } from '@/hooks/use-currency'
import {
  calculateProgress,
  monthsRemaining,
  monthlySavingsNeeded,
} from '@/lib/calculations'
import type { SavingsGoal } from '@/types/finance'

interface SavingsGoalCardProps {
  goal: SavingsGoal
}

export function SavingsGoalCard({ goal }: SavingsGoalCardProps) {
  const progress = calculateProgress(goal.currentAmount, goal.targetAmount)
  const remaining = goal.targetAmount - goal.currentAmount
  const endDate = new Date(goal.endDate)
  const monthsLeft = monthsRemaining(endDate)
  const neededPerMonth = monthlySavingsNeeded(remaining, endDate)

  return (
    <Link href={`/ahorros/${goal.id}`}>
      <Card className="transition-colors hover:bg-muted/50">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PiggyBank className="h-4 w-4 text-blue-500" />
              <CardTitle className="text-base">{goal.name}</CardTitle>
            </div>
            <Badge variant={goal.isActive ? 'default' : 'secondary'}>
              {goal.isActive ? 'Activa' : 'Completada'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={progress} className="h-2" />
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-muted-foreground">
              {formatCOP(goal.currentAmount)} de {formatCOP(goal.targetAmount)}
            </span>
            <span className="font-medium">{progress.toFixed(0)}%</span>
          </div>
          {goal.isActive && remaining > 0 && (
            <div className="mt-2 text-xs text-muted-foreground">
              <span>Faltan {formatCOP(remaining)} &middot; </span>
              <span>{monthsLeft} meses restantes &middot; </span>
              <span className="font-medium text-blue-600">
                {formatCOP(neededPerMonth)}/mes necesarios
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}

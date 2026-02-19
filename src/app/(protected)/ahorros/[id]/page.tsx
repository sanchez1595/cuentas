'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, PiggyBank, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCOP } from '@/hooks/use-currency'
import {
  calculateProgress,
  monthsRemaining,
  monthlySavingsNeeded,
} from '@/lib/calculations'
import { MONTHS } from '@/lib/constants'
import {
  useSavingsGoal,
  useDeleteSavingsGoal,
} from '@/services/savings-goals-service'
import { SavingsGoalForm } from '@/components/features/savings/savings-goal-form'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'

export default function SavingsGoalDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { data: response, isLoading } = useSavingsGoal(id)
  const deleteMutation = useDeleteSavingsGoal()
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const goal = response?.data

  if (isLoading || !goal) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-60" />
      </div>
    )
  }

  const progress = calculateProgress(goal.currentAmount, goal.targetAmount)
  const remaining = goal.targetAmount - goal.currentAmount
  const endDate = new Date(goal.endDate)
  const monthsLeft = monthsRemaining(endDate)
  const neededPerMonth = monthlySavingsNeeded(remaining, endDate)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/ahorros')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <PiggyBank className="h-5 w-5 text-blue-500" />
          <h1 className="text-xl font-semibold">{goal.name}</h1>
          <Badge variant={goal.isActive ? 'default' : 'secondary'}>
            {goal.isActive ? 'Activa' : 'Completada'}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowEdit(true)}
          >
            <Pencil className="mr-1 h-3.5 w-3.5" /> Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive"
            onClick={() => setShowDelete(true)}
          >
            <Trash2 className="mr-1 h-3.5 w-3.5" /> Eliminar
          </Button>
        </div>
      </div>

      {/* Progress Card */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">Meta</p>
              <p className="text-xl font-bold">
                {formatCOP(goal.targetAmount)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ahorrado</p>
              <p className="text-xl font-bold text-emerald-600">
                {formatCOP(goal.currentAmount)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Restante</p>
              <p className="text-xl font-bold text-orange-600">
                {formatCOP(remaining)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Necesario/mes</p>
              <p className="text-xl font-bold text-blue-600">
                {formatCOP(neededPerMonth)}
              </p>
            </div>
          </div>
          <Progress value={progress} className="mt-4 h-3" />
          <div className="mt-1 flex justify-between text-xs text-muted-foreground">
            <span>{progress.toFixed(0)}% completado</span>
            <span>{monthsLeft} meses restantes</span>
          </div>
        </CardContent>
      </Card>

      {/* Contributions History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Historial de Contribuciones
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!goal.contributions || goal.contributions.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Sin contribuciones registradas
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mes</TableHead>
                  <TableHead className="text-right">Presupuesto</TableHead>
                  <TableHead className="text-right">Aportado</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {goal.contributions.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      {MONTHS[c.month - 1]?.label} {c.year}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCOP(c.budgetAmount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCOP(c.actualAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={c.isPaid ? 'default' : 'outline'}>
                        {c.isPaid ? 'Pagado' : 'Pendiente'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <SavingsGoalForm open={showEdit} onOpenChange={setShowEdit} goal={goal} />
      <ConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        title="Eliminar meta"
        description="Estas seguro? Se eliminaran todas las contribuciones asociadas."
        onConfirm={() => {
          deleteMutation.mutate(id, {
            onSuccess: () => router.push('/ahorros'),
          })
        }}
      />
    </div>
  )
}

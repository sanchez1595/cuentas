'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, CreditCard, Pencil, Trash2 } from 'lucide-react'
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
import { calculateProgress } from '@/lib/calculations'
import { MONTHS } from '@/lib/constants'
import { useDebt, useDeleteDebt } from '@/services/debts-service'
import { DebtForm } from '@/components/features/debts/debt-form'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'

export default function DebtDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const { data: response, isLoading } = useDebt(id)
  const deleteMutation = useDeleteDebt()
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  const debt = response?.data

  if (isLoading || !debt) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-60" />
      </div>
    )
  }

  const paid = debt.principalAmount - debt.currentBalance
  const progress = calculateProgress(paid, debt.principalAmount)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/deudas')}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <CreditCard className="h-5 w-5 text-red-500" />
          <h1 className="text-xl font-semibold">{debt.name}</h1>
          <Badge variant={debt.isActive ? 'destructive' : 'secondary'}>
            {debt.isActive ? 'Activa' : 'Pagada'}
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

      {/* Key Metrics */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div>
              <p className="text-sm text-muted-foreground">Monto Original</p>
              <p className="text-lg font-bold">
                {formatCOP(debt.principalAmount)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Saldo Actual</p>
              <p className="text-lg font-bold text-red-600">
                {formatCOP(debt.currentBalance)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pagado</p>
              <p className="text-lg font-bold text-emerald-600">
                {formatCOP(paid)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cuota Mensual</p>
              <p className="text-lg font-bold">
                {formatCOP(debt.monthlyPayment)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tasa Anual</p>
              <p className="text-lg font-bold">
                {(debt.annualInterestRate * 100).toFixed(1)}%
              </p>
            </div>
          </div>
          <Progress value={progress} className="mt-4 h-3" />
          <p className="mt-1 text-center text-xs text-muted-foreground">
            {progress.toFixed(0)}% pagado &middot; {debt.totalMonths} meses
            total
          </p>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Historial de Pagos</CardTitle>
        </CardHeader>
        <CardContent>
          {!debt.payments || debt.payments.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Sin pagos registrados
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mes</TableHead>
                  <TableHead className="text-right">Cuota</TableHead>
                  <TableHead className="text-right">Pagado</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {debt.payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      {MONTHS[p.month - 1]?.label} {p.year}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCOP(p.budgetAmount)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCOP(p.actualAmount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.isPaid ? 'default' : 'outline'}>
                        {p.isPaid ? 'Pagado' : 'Pendiente'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DebtForm open={showEdit} onOpenChange={setShowEdit} debt={debt} />
      <ConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        title="Eliminar deuda"
        description="Estas seguro? Se eliminaran todos los pagos asociados."
        onConfirm={() => {
          deleteMutation.mutate(id, {
            onSuccess: () => router.push('/deudas'),
          })
        }}
      />
    </div>
  )
}

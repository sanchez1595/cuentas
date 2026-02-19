'use client'

import { useState } from 'react'
import { CreditCard, Trash2 } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { SectionCard } from './section-card'
import { EditableCell } from './editable-cell'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { AllocationSelect } from '@/components/shared/allocation-select'
import { formatCOP } from '@/hooks/use-currency'
import { SECTION_COLORS } from '@/lib/constants'
import {
  useMonthlyDebtPayments,
  useCreateMonthlyDebtPayment,
  useUpdateMonthlyDebtPayment,
  useDeleteMonthlyDebtPayment,
} from '@/services/monthly-debt-payments-service'
import { useDebts } from '@/services/debts-service'
import { useIncomes, getLeafIncomes } from '@/services/income-service'

interface DebtsSectionProps {
  year: number
  month: number
}

export function DebtsSection({ year, month }: DebtsSectionProps) {
  const { data: response, isLoading } = useMonthlyDebtPayments(year, month)
  const { data: debtsResponse } = useDebts()
  const { data: incomesResponse } = useIncomes(year, month)
  const incomes = getLeafIncomes(incomesResponse?.data ?? [])
  const createMutation = useCreateMonthlyDebtPayment()
  const updateMutation = useUpdateMonthlyDebtPayment()
  const deleteMutation = useDeleteMonthlyDebtPayment()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [addingDebtId, setAddingDebtId] = useState<string>('')

  const payments = response?.data ?? []
  const debts = debtsResponse?.data ?? []
  const usedDebtIds = new Set(payments.map((p) => p.debtId))
  const availableDebts = debts.filter((d) => d.isActive && !usedDebtIds.has(d.id))
  const totalBudget = payments.reduce((sum, p) => sum + p.budgetAmount, 0)
  const totalActual = payments.reduce((sum, p) => sum + p.actualAmount, 0)
  const paidCount = payments.filter((p) => p.isPaid).length

  const handleAddDebt = (debtId: string) => {
    if (!debtId) return
    const debt = debts.find((d) => d.id === debtId)
    createMutation.mutate({
      year,
      month,
      debtId,
      budgetAmount: debt?.monthlyPayment ?? 0,
      actualAmount: 0,
      isPaid: false,
      order: payments.length,
    })
    setAddingDebtId('')
  }

  if (isLoading) {
    return (
      <SectionCard title="Deudas" icon={CreditCard} color={SECTION_COLORS.debts}>
        <div className="h-20 animate-pulse rounded bg-muted" />
      </SectionCard>
    )
  }

  return (
    <>
      <SectionCard
        title="Deudas"
        icon={CreditCard}
        color={SECTION_COLORS.debts}
        badge={payments.length > 0 ? `${paidCount}/${payments.length} pagados` : undefined}
        total={formatCOP(totalBudget)}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Deuda</TableHead>
              <TableHead className="w-32 text-right">Cuota</TableHead>
              <TableHead className="w-32 text-right">Pagado</TableHead>
              <TableHead className="w-40">Se paga con</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment) => (
              <TableRow
                key={payment.id}
                className={payment.isPaid ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}
              >
                <TableCell>
                  <Checkbox
                    checked={payment.isPaid}
                    onCheckedChange={(checked) =>
                      updateMutation.mutate({
                        id: payment.id,
                        input: { isPaid: checked === true },
                      })
                    }
                  />
                </TableCell>
                <TableCell
                  className={payment.isPaid ? 'line-through text-muted-foreground' : ''}
                >
                  {payment.debt?.name ?? 'Deuda sin nombre'}
                </TableCell>
                <TableCell className="text-right">
                  <EditableCell
                    value={payment.budgetAmount}
                    onSave={(budgetAmount) =>
                      updateMutation.mutate({ id: payment.id, input: { budgetAmount } })
                    }
                    className="text-right"
                  />
                </TableCell>
                <TableCell className="text-right">
                  <EditableCell
                    value={payment.actualAmount}
                    onSave={(actualAmount) =>
                      updateMutation.mutate({ id: payment.id, input: { actualAmount } })
                    }
                    className="text-right"
                  />
                </TableCell>
                <TableCell>
                  <AllocationSelect
                    expenseId={payment.id}
                    expenseType="debt"
                    expenseBudget={payment.budgetAmount}
                    incomes={incomes}
                  />
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteId(payment.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {availableDebts.length > 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-1">
                  <Select value={addingDebtId} onValueChange={handleAddDebt}>
                    <SelectTrigger className="h-7 text-xs text-muted-foreground">
                      <SelectValue placeholder="+ Agregar pago de deuda..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableDebts.map((debt) => (
                        <SelectItem key={debt.id} value={debt.id}>
                          {debt.name} ({formatCOP(debt.monthlyPayment)}/mes)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {payments.length > 0 && (
          <div className="mt-2 flex justify-end gap-6 border-t pt-2 text-sm text-muted-foreground">
            <span>
              Cuota:{' '}
              <strong className="text-foreground">{formatCOP(totalBudget)}</strong>
            </span>
            <span>
              Pagado:{' '}
              <strong className="text-foreground">{formatCOP(totalActual)}</strong>
            </span>
          </div>
        )}
      </SectionCard>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Eliminar pago de deuda"
        description="Esta seguro? Solo se elimina el pago de este mes."
        onConfirm={() => {
          if (deleteId) {
            deleteMutation.mutate({ id: deleteId, year, month })
            setDeleteId(null)
          }
        }}
      />
    </>
  )
}

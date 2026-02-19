'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { ShoppingCart, Trash2, ChevronRight, ChevronDown, Plus } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { AllocationSelect } from '@/components/shared/allocation-select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { SectionCard } from './section-card'
import { EditableCell } from './editable-cell'
import { AddItemRow } from './add-item-row'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { formatCOP } from '@/hooks/use-currency'
import { SECTION_COLORS } from '@/lib/constants'
import { buildTree, flattenTree, type TreeNode } from '@/lib/build-tree'
import {
  useVariableExpenses,
  useCreateVariableExpense,
  useUpdateVariableExpense,
  useDeleteVariableExpense,
} from '@/services/variable-expenses-service'
import { useIncomes, getLeafIncomes } from '@/services/income-service'
import { InvoiceUploadDialog } from '@/components/features/invoices/invoice-upload-dialog'
import { InvoiceReviewDialog } from '@/components/features/invoices/invoice-review-dialog'
import type { VariableExpense, Invoice } from '@/types/finance'

type VariableExpenseNode = VariableExpense & TreeNode<VariableExpense>

interface VariableExpensesSectionProps {
  year: number
  month: number
}

export function VariableExpensesSection({ year, month }: VariableExpensesSectionProps) {
  const { data: response, isLoading } = useVariableExpenses(year, month)
  const { data: incomesResponse } = useIncomes(year, month)
  const createMutation = useCreateVariableExpense()
  const updateMutation = useUpdateVariableExpense()
  const deleteMutation = useDeleteVariableExpense()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [addingChildOf, setAddingChildOf] = useState<string | null>(null)
  const [reviewInvoice, setReviewInvoice] = useState<Invoice | null>(null)

  const expenses = response?.data ?? []
  const incomes = getLeafIncomes(incomesResponse?.data ?? [])

  // Build multi-level tree
  const tree = useMemo(() => buildTree(expenses), [expenses])

  // Flatten tree respecting expand/collapse
  const visibleRows = useMemo(
    () => flattenTree(tree, expandedIds),
    [tree, expandedIds]
  )

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  // Auto-expand parents that have children
  const parentIdKeys = expenses
    .filter((e) => e.parentId)
    .map((e) => e.parentId!)
    .sort()
    .join(',')

  useEffect(() => {
    if (!parentIdKeys) return
    const parentIds = parentIdKeys.split(',')
    setExpandedIds((prev) => {
      let changed = false
      for (const id of parentIds) {
        if (!prev.has(id)) { changed = true; break }
      }
      if (!changed) return prev
      const next = new Set(prev)
      for (const id of parentIds) next.add(id)
      return next
    })
  }, [parentIdKeys])

  // Compute budget for a node: if it has children, sum their computed budgets recursively
  const getDisplayBudget = useCallback((node: VariableExpenseNode): number => {
    if (node.children.length > 0) {
      return (node.children as VariableExpenseNode[]).reduce(
        (sum, child) => sum + getDisplayBudget(child),
        0
      )
    }
    return node.budget
  }, [])

  // Compute actual for a node: if it has children, sum their computed actuals recursively
  const getDisplayActual = useCallback((node: VariableExpenseNode): number => {
    if (node.children.length > 0) {
      return (node.children as VariableExpenseNode[]).reduce(
        (sum, child) => sum + getDisplayActual(child),
        0
      )
    }
    return node.actual
  }, [])

  // Totals: only sum root-level items
  const totalBudget = tree.reduce((sum, root) => sum + getDisplayBudget(root), 0)
  const totalActual = tree.reduce((sum, root) => sum + getDisplayActual(root), 0)
  const paidCount = expenses.filter((e) => e.isPaid).length

  const handleAdd = (name: string) => {
    createMutation.mutate({
      year,
      month,
      name,
      budget: 0,
      actual: 0,
      type: 'Deseos',
      category: 'Personal',
      isPaid: false,
      order: tree.length,
      parentId: null,
      invoiceId: null,
    })
  }

  const handleAddChild = (parentId: string, name: string) => {
    const parent = expenses.find((e) => e.id === parentId)
    const siblings = expenses.filter((e) => e.parentId === parentId)
    createMutation.mutate({
      year,
      month,
      name,
      budget: 0,
      actual: 0,
      type: parent?.type ?? 'Deseos',
      category: parent?.category ?? 'Personal',
      isPaid: false,
      order: siblings.length,
      parentId,
      invoiceId: null,
    })
    setAddingChildOf(null)
  }

  const deleteTarget = expenses.find((e) => e.id === deleteId)
  const deleteHasChildren = deleteTarget
    ? expenses.some((e) => e.parentId === deleteTarget.id)
    : false

  if (isLoading) {
    return (
      <SectionCard
        title="Gastos Variables"
        icon={ShoppingCart}
        color={SECTION_COLORS.variableExpenses}
      >
        <div className="h-20 animate-pulse rounded bg-muted" />
      </SectionCard>
    )
  }

  return (
    <>
      <SectionCard
        title="Gastos Variables"
        icon={ShoppingCart}
        color={SECTION_COLORS.variableExpenses}
        badge={expenses.length > 0 ? `${paidCount}/${expenses.length} pagados` : undefined}
        total={formatCOP(totalBudget)}
        headerAction={
          <InvoiceUploadDialog
            year={year}
            month={month}
            expenseType="variable"
            onSuccess={(invoice) => setReviewInvoice(invoice)}
          />
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Concepto</TableHead>
              <TableHead className="w-24">Tipo</TableHead>
              <TableHead className="w-32 text-right">Presupuesto</TableHead>
              <TableHead className="w-32 text-right">Real</TableHead>
              <TableHead className="w-40">Se paga con</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((expense) => {
              const isParent = expense.children.length > 0
              const isExpanded = expandedIds.has(expense.id)
              const displayActual = getDisplayActual(expense)

              return (
                <TableRow
                  key={expense.id}
                  className={expense.isPaid ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}
                >
                  <TableCell>
                    <Checkbox
                      checked={expense.isPaid}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({
                          id: expense.id,
                          input: { isPaid: checked === true },
                        })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div
                      className="flex items-center gap-1"
                      style={{ paddingLeft: `${expense.depth * 24}px` }}
                    >
                      {isParent ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 shrink-0"
                          onClick={() => toggleExpand(expense.id)}
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-3 w-3" />
                          ) : (
                            <ChevronRight className="h-3 w-3" />
                          )}
                        </Button>
                      ) : (
                        <div className="w-5 shrink-0" />
                      )}
                      <EditableCell
                        value={0}
                        onSave={() => {}}
                        type="text"
                        textValue={expense.name}
                        onSaveText={(name) =>
                          updateMutation.mutate({ id: expense.id, input: { name } })
                        }
                        className={expense.isPaid ? 'line-through text-muted-foreground' : ''}
                      />
                      {isParent && (
                        <Badge variant="outline" className="ml-1 text-[10px] px-1.5 py-0">
                          {expense.children.length}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={expense.type === 'Necesidades' ? 'default' : 'secondary'}
                      className="cursor-pointer text-xs"
                      onClick={() =>
                        updateMutation.mutate({
                          id: expense.id,
                          input: {
                            type: expense.type === 'Necesidades' ? 'Deseos' : 'Necesidades',
                          },
                        })
                      }
                    >
                      {expense.type === 'Necesidades' ? 'Nec' : 'Des'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {isParent ? (
                      <span className="px-2 py-1 text-sm tabular-nums text-muted-foreground">
                        {formatCOP(getDisplayBudget(expense))}
                      </span>
                    ) : (
                      <EditableCell
                        value={expense.budget}
                        onSave={(budget) =>
                          updateMutation.mutate({ id: expense.id, input: { budget } })
                        }
                        className="text-right"
                      />
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {isParent ? (
                      <span className="px-2 py-1 text-sm tabular-nums text-muted-foreground">
                        {formatCOP(displayActual)}
                      </span>
                    ) : (
                      <EditableCell
                        value={expense.actual}
                        onSave={(actual) =>
                          updateMutation.mutate({ id: expense.id, input: { actual } })
                        }
                        className="text-right"
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    {!isParent && (
                      <AllocationSelect
                        expenseId={expense.id}
                        expenseType="variable"
                        expenseBudget={expense.budget}
                        incomes={incomes}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => setAddingChildOf(expense.id)}
                        title="Agregar sub-gasto"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteId(expense.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}

            {addingChildOf && (
              <tr>
                <td colSpan={7} className="px-2 py-1">
                  <div
                    style={{
                      paddingLeft: `${((visibleRows.find((r) => r.id === addingChildOf)?.depth ?? 0) + 1) * 24 + 20}px`,
                    }}
                  >
                    <AddChildInput
                      onAdd={(name) => handleAddChild(addingChildOf, name)}
                      onCancel={() => setAddingChildOf(null)}
                    />
                  </div>
                </td>
              </tr>
            )}

            <AddItemRow onAdd={handleAdd} placeholder="Agregar gasto variable..." colSpan={7} />
          </TableBody>
        </Table>
        {expenses.length > 0 && (
          <div className="mt-2 flex justify-end gap-6 border-t pt-2 text-sm text-muted-foreground">
            <span>
              Presupuesto:{' '}
              <strong className="text-foreground">{formatCOP(totalBudget)}</strong>
            </span>
            <span>
              Real:{' '}
              <strong className="text-foreground">{formatCOP(totalActual)}</strong>
            </span>
          </div>
        )}
      </SectionCard>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Eliminar gasto variable"
        description={
          deleteHasChildren
            ? 'Se eliminaran todos los sub-gastos y las asignaciones asociadas.'
            : 'Se eliminaran tambien las asignaciones asociadas.'
        }
        onConfirm={() => {
          if (deleteId) {
            deleteMutation.mutate({ id: deleteId, year, month })
            setDeleteId(null)
          }
        }}
      />

      {reviewInvoice && (
        <InvoiceReviewDialog
          invoice={reviewInvoice}
          expenseType="variable"
          existingExpenses={tree.map((e) => ({ id: e.id, name: e.name }))}
          open={!!reviewInvoice}
          onOpenChange={(open) => { if (!open) setReviewInvoice(null) }}
          year={year}
          month={month}
        />
      )}
    </>
  )
}

function AddChildInput({
  onAdd,
  onCancel,
}: {
  onAdd: (name: string) => void
  onCancel: () => void
}) {
  const [name, setName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const submit = () => {
    const trimmed = name.trim()
    if (trimmed) onAdd(trimmed)
    else onCancel()
  }

  return (
    <Input
      ref={inputRef}
      value={name}
      onChange={(e) => setName(e.target.value)}
      onBlur={submit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          submit()
        }
        if (e.key === 'Escape') onCancel()
      }}
      className="h-7 text-sm"
      placeholder="Nombre del sub-gasto..."
    />
  )
}

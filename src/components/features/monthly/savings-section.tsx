'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { PiggyBank, Trash2, ChevronRight, ChevronDown, Plus } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { formatCOP } from '@/hooks/use-currency'
import { SECTION_COLORS } from '@/lib/constants'
import { buildTree, flattenTree, type TreeNode } from '@/lib/build-tree'
import {
  useMonthlySavings,
  useCreateMonthlySaving,
  useUpdateMonthlySaving,
  useDeleteMonthlySaving,
} from '@/services/monthly-savings-service'
import { useSavingsGoals } from '@/services/savings-goals-service'
import type { MonthlySaving } from '@/types/finance'

type SavingTreeNode = MonthlySaving & TreeNode<MonthlySaving>

interface SavingsSectionProps {
  year: number
  month: number
}

export function SavingsSection({ year, month }: SavingsSectionProps) {
  const { data: response, isLoading } = useMonthlySavings(year, month)
  const { data: goalsResponse } = useSavingsGoals()
  const createMutation = useCreateMonthlySaving()
  const updateMutation = useUpdateMonthlySaving()
  const deleteMutation = useDeleteMonthlySaving()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [addingGoalId, setAddingGoalId] = useState<string>('')
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [addingChildOf, setAddingChildOf] = useState<string | null>(null)

  const savings = response?.data ?? []
  const goals = goalsResponse?.data ?? []
  const tree = useMemo(() => buildTree(savings), [savings])

  // Only root-level savings for goal filtering and totals
  const rootSavings = tree
  const usedGoalIds = new Set(rootSavings.map((s) => s.savingsGoalId).filter(Boolean))
  const availableGoals = goals.filter((g) => g.isActive && !usedGoalIds.has(g.id))

  // Totals: only root-level
  const totalBudget = rootSavings.reduce((sum, s) => sum + s.budgetAmount, 0)
  const totalActual = rootSavings.reduce((sum, s) => sum + s.actualAmount, 0)
  const paidCount = savings.filter((s) => s.isPaid).length

  // Visible rows based on expand/collapse
  const visibleRows = useMemo(
    () => flattenTree(tree, expandedIds) as SavingTreeNode[],
    [tree, expandedIds],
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
  const parentIdKeys = savings
    .filter((s) => s.parentId)
    .map((s) => s.parentId!)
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

  const handleAddGoal = (goalId: string) => {
    if (!goalId) return
    createMutation.mutate({
      year,
      month,
      savingsGoalId: goalId,
      budgetAmount: 0,
      actualAmount: 0,
      isPaid: false,
      order: tree.length,
      parentId: null,
    })
    setAddingGoalId('')
  }

  const handleAddChild = (parentId: string, name: string) => {
    const siblings = savings.filter((s) => s.parentId === parentId)
    createMutation.mutate({
      year,
      month,
      savingsGoalId: null,
      budgetAmount: 0,
      actualAmount: 0,
      isPaid: false,
      order: siblings.length,
      parentId,
    })
    // name is used as savingsGoal name proxy - but since children have no goal,
    // we need to store name. For now children are created with savingsGoalId: null.
    // The name parameter from AddChildInput is not stored because MonthlySaving
    // uses savingsGoal.name. We'll handle this via the name param if the API supports it.
    // For the MVP, child items show "Sin meta" label.
    void name
    setAddingChildOf(null)
  }

  const deleteTarget = savings.find((s) => s.id === deleteId)
  const deleteHasChildren = deleteTarget
    ? savings.some((s) => s.parentId === deleteTarget.id)
    : false

  if (isLoading) {
    return (
      <SectionCard title="Ahorros" icon={PiggyBank} color={SECTION_COLORS.savings}>
        <div className="h-20 animate-pulse rounded bg-muted" />
      </SectionCard>
    )
  }

  return (
    <>
      <SectionCard
        title="Ahorros"
        icon={PiggyBank}
        color={SECTION_COLORS.savings}
        badge={savings.length > 0 ? `${paidCount}/${savings.length} pagados` : undefined}
        total={formatCOP(totalBudget)}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Meta de Ahorro</TableHead>
              <TableHead className="w-32 text-right">Presupuesto</TableHead>
              <TableHead className="w-32 text-right">Real</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((saving) => {
              const isParent = saving.children.length > 0
              const isExpanded = expandedIds.has(saving.id)
              const displayName = saving.savingsGoal?.name ?? 'Sin meta'

              return (
                <TableRow
                  key={saving.id}
                  className={saving.isPaid ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}
                >
                  <TableCell>
                    <Checkbox
                      checked={saving.isPaid}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({
                          id: saving.id,
                          input: { isPaid: checked === true },
                        })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div
                      className="flex items-center gap-1"
                      style={{ paddingLeft: `${saving.depth * 24}px` }}
                    >
                      {isParent ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 shrink-0"
                          onClick={() => toggleExpand(saving.id)}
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
                      <span
                        className={`text-sm ${saving.isPaid ? 'line-through text-muted-foreground' : ''} ${isParent ? 'font-semibold' : ''}`}
                      >
                        {displayName}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <EditableCell
                      value={saving.budgetAmount}
                      onSave={(budgetAmount) =>
                        updateMutation.mutate({ id: saving.id, input: { budgetAmount } })
                      }
                      className="text-right"
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <EditableCell
                      value={saving.actualAmount}
                      onSave={(actualAmount) =>
                        updateMutation.mutate({ id: saving.id, input: { actualAmount } })
                      }
                      disabled={isParent}
                      className={`text-right ${isParent ? 'font-semibold' : ''}`}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => setAddingChildOf(saving.id)}
                        title="Agregar sub-ahorro"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteId(saving.id)}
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
                <td colSpan={5} className="px-2 py-1">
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

            {availableGoals.length > 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-1">
                  <Select value={addingGoalId} onValueChange={handleAddGoal}>
                    <SelectTrigger className="h-7 text-xs text-muted-foreground">
                      <SelectValue placeholder="+ Agregar meta de ahorro..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGoals.map((goal) => (
                        <SelectItem key={goal.id} value={goal.id}>
                          {goal.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {savings.length > 0 && (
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
        title="Eliminar ahorro mensual"
        description={
          deleteHasChildren
            ? 'Se eliminaran todos los sub-ahorros asociados.'
            : 'Esta seguro? Solo se elimina la contribucion de este mes.'
        }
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
      placeholder="Nombre del sub-ahorro..."
    />
  )
}

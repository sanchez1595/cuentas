'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { TrendingUp, Trash2, ChevronRight, ChevronDown, Plus } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { AddItemRow } from './add-item-row'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { formatCOP } from '@/hooks/use-currency'
import { SECTION_COLORS } from '@/lib/constants'
import { buildTree, flattenTree, type TreeNode } from '@/lib/build-tree'
import {
  useMonthlyInvestments,
  useCreateMonthlyInvestment,
  useUpdateMonthlyInvestment,
  useDeleteMonthlyInvestment,
} from '@/services/monthly-investments-service'
import type { MonthlyInvestment } from '@/types/finance'

type InvestmentTreeNode = MonthlyInvestment & TreeNode<MonthlyInvestment>

interface InvestmentsSectionProps {
  year: number
  month: number
}

export function InvestmentsSection({ year, month }: InvestmentsSectionProps) {
  const { data: response, isLoading } = useMonthlyInvestments(year, month)
  const createMutation = useCreateMonthlyInvestment()
  const updateMutation = useUpdateMonthlyInvestment()
  const deleteMutation = useDeleteMonthlyInvestment()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [addingChildOf, setAddingChildOf] = useState<string | null>(null)

  const investments = response?.data ?? []
  const tree = useMemo(() => buildTree(investments), [investments])

  // Total: only sum root-level
  const total = tree.reduce((sum, root) => sum + root.budget, 0)
  const paidCount = investments.filter((i) => i.isPaid).length

  // Visible rows based on expand/collapse
  const visibleRows = useMemo(
    () => flattenTree(tree, expandedIds) as InvestmentTreeNode[],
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
  const parentIdKeys = investments
    .filter((i) => i.parentId)
    .map((i) => i.parentId!)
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

  const handleAddRoot = (name: string) => {
    createMutation.mutate({
      year,
      month,
      name,
      budget: 0,
      isPaid: false,
      order: tree.length,
      parentId: null,
    })
  }

  const handleAddChild = (parentId: string, name: string) => {
    const siblings = investments.filter((i) => i.parentId === parentId)
    createMutation.mutate({
      year,
      month,
      name,
      budget: 0,
      isPaid: false,
      order: siblings.length,
      parentId,
    })
    setAddingChildOf(null)
  }

  const deleteTarget = investments.find((i) => i.id === deleteId)
  const deleteHasChildren = deleteTarget
    ? investments.some((i) => i.parentId === deleteTarget.id)
    : false

  if (isLoading) {
    return (
      <SectionCard title="Inversiones" icon={TrendingUp} color={SECTION_COLORS.investments}>
        <div className="h-20 animate-pulse rounded bg-muted" />
      </SectionCard>
    )
  }

  return (
    <>
      <SectionCard
        title="Inversiones"
        icon={TrendingUp}
        color={SECTION_COLORS.investments}
        badge={investments.length > 0 ? `${paidCount}/${investments.length} pagados` : undefined}
        total={formatCOP(total)}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Concepto</TableHead>
              <TableHead className="w-40 text-right">Monto</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((investment) => {
              const isParent = investment.children.length > 0
              const isExpanded = expandedIds.has(investment.id)

              return (
                <TableRow
                  key={investment.id}
                  className={investment.isPaid ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}
                >
                  <TableCell>
                    <Checkbox
                      checked={investment.isPaid}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({
                          id: investment.id,
                          input: { isPaid: checked === true },
                        })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div
                      className="flex items-center gap-1"
                      style={{ paddingLeft: `${investment.depth * 24}px` }}
                    >
                      {isParent ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 shrink-0"
                          onClick={() => toggleExpand(investment.id)}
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
                        textValue={investment.name}
                        onSaveText={(name) =>
                          updateMutation.mutate({ id: investment.id, input: { name } })
                        }
                        className={`${investment.isPaid ? 'line-through text-muted-foreground' : ''} ${isParent ? 'font-semibold' : ''}`}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <EditableCell
                      value={investment.budget}
                      onSave={(budget) =>
                        updateMutation.mutate({ id: investment.id, input: { budget } })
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
                        onClick={() => setAddingChildOf(investment.id)}
                        title="Agregar sub-inversion"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteId(investment.id)}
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
                <td colSpan={4} className="px-2 py-1">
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

            <AddItemRow onAdd={handleAddRoot} placeholder="Agregar inversion..." colSpan={4} />
          </TableBody>
        </Table>
      </SectionCard>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Eliminar inversion"
        description={
          deleteHasChildren
            ? 'Se eliminaran todas las sub-inversiones asociadas.'
            : 'Esta seguro de eliminar esta inversion?'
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
      placeholder="Nombre de la sub-inversion..."
    />
  )
}

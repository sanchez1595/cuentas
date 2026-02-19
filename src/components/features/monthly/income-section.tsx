'use client'

import { useState, useMemo, useCallback, useRef, useEffect } from 'react'
import { DollarSign, Trash2, ChevronRight, ChevronDown, Plus } from 'lucide-react'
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
import { SECTION_COLORS, INCOME_COLORS } from '@/lib/constants'
import {
  useIncomes,
  useCreateIncome,
  useUpdateIncome,
  useDeleteIncome,
  buildIncomeTree,
  getDescendantAllocationsTotal,
  type IncomeTreeNode,
} from '@/services/income-service'

interface IncomeSectionProps {
  year: number
  month: number
}

export function IncomeSection({ year, month }: IncomeSectionProps) {
  const { data: response, isLoading } = useIncomes(year, month)
  const createMutation = useCreateIncome()
  const updateMutation = useUpdateIncome()
  const deleteMutation = useDeleteIncome()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [addingChildOf, setAddingChildOf] = useState<string | null>(null)

  const incomes = response?.data ?? []
  const tree = useMemo(() => buildIncomeTree(incomes), [incomes])

  // Total: solo sumar raices (ya incluyen sus hijos)
  const total = tree.reduce((sum, root) => sum + root.amount, 0)
  const paidCount = incomes.filter((i) => i.isPaid).length

  // Filas visibles segun expand/collapse
  const visibleRows = useMemo(() => {
    const result: IncomeTreeNode[] = []
    function walk(nodes: IncomeTreeNode[]) {
      for (const node of nodes) {
        result.push(node)
        if (node.children.length > 0 && expandedIds.has(node.id)) {
          walk(node.children)
        }
      }
    }
    walk(tree)
    return result
  }, [tree, expandedIds])

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  // Auto-expandir padres que tienen hijos
  const parentIdKeys = incomes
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
    const colorIndex = incomes.length % INCOME_COLORS.length
    createMutation.mutate({
      year,
      month,
      name,
      amount: 0,
      color: INCOME_COLORS[colorIndex] ?? '#3B82F6',
      isPaid: false,
      order: tree.length,
      parentId: null,
    })
  }

  const handleAddChild = (parentId: string, name: string) => {
    const parent = incomes.find((i) => i.id === parentId)
    const siblings = incomes.filter((i) => i.parentId === parentId)
    createMutation.mutate({
      year,
      month,
      name,
      amount: 0,
      color: parent?.color ?? INCOME_COLORS[incomes.length % INCOME_COLORS.length] ?? '#3B82F6',
      isPaid: false,
      order: siblings.length,
      parentId,
    })
    setAddingChildOf(null)
  }

  const deleteTarget = incomes.find((i) => i.id === deleteId)
  const deleteHasChildren = deleteTarget
    ? incomes.some((i) => i.parentId === deleteTarget.id)
    : false

  if (isLoading) {
    return (
      <SectionCard title="Ingresos" icon={DollarSign} color={SECTION_COLORS.income}>
        <div className="h-20 animate-pulse rounded bg-muted" />
      </SectionCard>
    )
  }

  return (
    <>
      <SectionCard
        title="Ingresos"
        icon={DollarSign}
        color={SECTION_COLORS.income}
        badge={incomes.length > 0 ? `${paidCount}/${incomes.length} pagados` : undefined}
        total={formatCOP(total)}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Concepto</TableHead>
              <TableHead className="w-32 text-right">Monto</TableHead>
              <TableHead className="w-32 text-right">Asignado</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((income) => {
              const isParent = income.children.length > 0
              const isExpanded = expandedIds.has(income.id)

              return (
                <TableRow
                  key={income.id}
                  className={income.isPaid ? 'bg-emerald-50/50 dark:bg-emerald-950/20' : ''}
                >
                  <TableCell>
                    <Checkbox
                      checked={income.isPaid}
                      onCheckedChange={(checked) =>
                        updateMutation.mutate({
                          id: income.id,
                          input: { isPaid: checked === true },
                        })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div
                      className="flex items-center gap-1"
                      style={{ paddingLeft: `${income.depth * 24}px` }}
                    >
                      {isParent ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 shrink-0"
                          onClick={() => toggleExpand(income.id)}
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
                      <div
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: income.color }}
                      />
                      <EditableCell
                        value={0}
                        onSave={() => {}}
                        type="text"
                        textValue={income.name}
                        onSaveText={(name) =>
                          updateMutation.mutate({ id: income.id, input: { name } })
                        }
                        className={income.isPaid ? 'line-through text-muted-foreground' : ''}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <EditableCell
                      value={income.amount}
                      onSave={(amount) =>
                        updateMutation.mutate({ id: income.id, input: { amount } })
                      }
                      disabled={isParent}
                      className={`text-right ${isParent ? 'font-semibold' : ''}`}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    {(() => {
                      // Para padres: sumar allocations de todos los descendientes
                      // Para hojas: solo sus propias allocations
                      const allocated = isParent
                        ? getDescendantAllocationsTotal(income, incomes)
                        : (income.allocations?.reduce((s, a) => s + a.amount, 0) ?? 0)
                      const available = income.amount - allocated
                      const overAllocated = available < 0
                      if (allocated === 0) return (
                        <span className="text-xs text-muted-foreground">-</span>
                      )
                      return (
                        <div className="space-y-0.5">
                          <div className={`text-sm tabular-nums ${overAllocated ? 'text-red-600 font-medium' : ''}`}>
                            {formatCOP(allocated)}
                          </div>
                          <div className={`text-[10px] ${overAllocated ? 'text-red-600' : 'text-muted-foreground'}`}>
                            {overAllocated ? 'Excede ' : 'Disp: '}{formatCOP(Math.abs(available))}
                          </div>
                        </div>
                      )
                    })()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => setAddingChildOf(income.id)}
                        title="Agregar sub-ingreso"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => setDeleteId(income.id)}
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

            <AddItemRow onAdd={handleAddRoot} placeholder="Agregar ingreso..." colSpan={5} />
          </TableBody>
        </Table>
      </SectionCard>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Eliminar ingreso"
        description={
          deleteHasChildren
            ? 'Se eliminaran todos los sub-ingresos y las asignaciones asociadas.'
            : 'Se eliminaran tambien las asignaciones asociadas.'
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
      placeholder="Nombre del sub-ingreso..."
    />
  )
}

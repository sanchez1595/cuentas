'use client'

import { useState, useMemo, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { InvoiceItemsTable } from './invoice-items-table'
import { formatCOP } from '@/hooks/use-currency'
import { DEFAULT_CATEGORIES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Invoice, InvoiceLineItem, ExpenseType } from '@/types/finance'

interface InvoiceReviewDialogProps {
  invoice: Invoice
  expenseType: 'fixed' | 'variable'
  existingExpenses: { id: string; name: string }[]
  open: boolean
  onOpenChange: (open: boolean) => void
  year: number
  month: number
}

export function InvoiceReviewDialog({
  invoice,
  expenseType,
  existingExpenses,
  open,
  onOpenChange,
  year,
  month,
}: InvoiceReviewDialogProps) {
  const queryClient = useQueryClient()

  // Parse extracted data to get line items
  const initialItems = useMemo((): InvoiceLineItem[] => {
    try {
      const parsed = JSON.parse(invoice.extractedData) as {
        lineItems?: InvoiceLineItem[]
      }
      return parsed.lineItems ?? []
    } catch {
      return []
    }
  }, [invoice.extractedData])

  const [items, setItems] = useState<InvoiceLineItem[]>(initialItems)
  const [type, setType] = useState<ExpenseType>('Necesidades')
  const [category, setCategory] = useState('Hogar')
  const [parentMode, setParentMode] = useState<'new' | 'existing'>('new')
  const [selectedParentId, setSelectedParentId] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Filter categories by expense type
  const filteredCategories = useMemo(
    () => DEFAULT_CATEGORIES.filter((c) => c.type === expenseType),
    [expenseType]
  )

  const invoiceDate = useMemo(() => {
    try {
      return new Date(invoice.invoiceDate).toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return 'Fecha no disponible'
    }
  }, [invoice.invoiceDate])

  const itemsTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.total, 0),
    [items]
  )

  const handleSubmit = useCallback(async () => {
    if (items.length === 0) {
      toast.error('Agrega al menos un item')
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        invoiceId: invoice.id,
        year,
        month,
        expenseType,
        type,
        category,
        parentId: parentMode === 'existing' && selectedParentId ? selectedParentId : undefined,
        lineItems: items.map((item) => ({
          name: item.name,
          amount: item.total,
        })),
      }

      const res = await fetch('/api/invoices/create-expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(
          (errorData as { error?: string }).error || `Error ${res.status}: ${res.statusText}`
        )
      }

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['fixed-expenses'] })
      queryClient.invalidateQueries({ queryKey: ['variable-expenses'] })
      queryClient.invalidateQueries({ queryKey: ['summary'] })

      toast.success('Gastos creados exitosamente', {
        description: `${items.length} items agregados desde la factura`,
      })
      onOpenChange(false)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear los gastos'
      toast.error('Error', { description: message })
    } finally {
      setIsSubmitting(false)
    }
  }, [
    items,
    invoice.id,
    expenseType,
    type,
    category,
    parentMode,
    selectedParentId,
    queryClient,
    onOpenChange,
  ])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Revisar Factura</DialogTitle>
          <DialogDescription>
            Revisa los datos extraidos y clasifica los gastos antes de crearlos.
          </DialogDescription>
        </DialogHeader>

        {/* Invoice Header Info */}
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 p-3">
          <Badge variant="outline" className="text-sm">
            {invoice.merchantName || 'Comercio desconocido'}
          </Badge>
          <Badge variant="secondary" className="text-sm">
            {invoiceDate}
          </Badge>
          <Badge variant="default" className="ml-auto text-sm">
            Total: {formatCOP(invoice.totalAmount)}
          </Badge>
        </div>

        {/* Classification Section */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Clasificacion</h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Expense Type (display only) */}
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">Tipo de Gasto</label>
              <div className="flex h-9 items-center rounded-md border bg-muted/50 px-3 text-sm">
                {expenseType === 'fixed' ? 'Gasto Fijo' : 'Gasto Variable'}
              </div>
            </div>

            {/* Necesidad / Deseo */}
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">Necesidad / Deseo</label>
              <Select value={type} onValueChange={(v) => setType(v as ExpenseType)}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Necesidades">Necesidades</SelectItem>
                  <SelectItem value="Deseos">Deseos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs text-muted-foreground">Categoria</label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {filteredCategories.map((cat) => (
                    <SelectItem key={cat.name} value={cat.name}>
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Parent Selection */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Gasto padre</h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setParentMode('new')}
              className={cn(
                'flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors',
                parentMode === 'new'
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'hover:bg-muted/50'
              )}
            >
              <span className="text-sm font-medium">Crear nuevo gasto padre</span>
              <span className="text-xs text-muted-foreground">
                Usa &quot;{invoice.merchantName || 'Factura'}&quot; como nombre
              </span>
            </button>

            <button
              type="button"
              onClick={() => setParentMode('existing')}
              className={cn(
                'flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors',
                parentMode === 'existing'
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'hover:bg-muted/50',
                existingExpenses.length === 0 && 'cursor-not-allowed opacity-50'
              )}
              disabled={existingExpenses.length === 0}
            >
              <span className="text-sm font-medium">Agregar a gasto existente</span>
              <span className="text-xs text-muted-foreground">
                {existingExpenses.length > 0
                  ? `${existingExpenses.length} gastos disponibles`
                  : 'No hay gastos existentes'}
              </span>
            </button>
          </div>

          {parentMode === 'existing' && existingExpenses.length > 0 && (
            <Select value={selectedParentId} onValueChange={setSelectedParentId}>
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Seleccionar gasto padre..." />
              </SelectTrigger>
              <SelectContent>
                {existingExpenses.map((expense) => (
                  <SelectItem key={expense.id} value={expense.id}>
                    {expense.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Line Items Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Items de la factura</h4>
            <span className="text-sm text-muted-foreground">
              Total: <strong className="text-foreground">{formatCOP(itemsTotal)}</strong>
            </span>
          </div>
          <InvoiceItemsTable items={items} onChange={setItems} />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || items.length === 0}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Crear Gastos
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

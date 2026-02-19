'use client'

import { useCallback } from 'react'
import { Plus, X } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { formatCOP } from '@/hooks/use-currency'

interface LineItem {
  name: string
  quantity: number
  unitPrice: number
  total: number
}

interface InvoiceItemsTableProps {
  items: LineItem[]
  onChange: (items: LineItem[]) => void
}

export function InvoiceItemsTable({ items, onChange }: InvoiceItemsTableProps) {
  const updateItem = useCallback(
    (index: number, field: keyof LineItem, value: string | number) => {
      const updated = items.map((item, i) => {
        if (i !== index) return item

        const newItem = { ...item }

        if (field === 'name') {
          newItem.name = value as string
        } else if (field === 'quantity') {
          const qty = typeof value === 'string' ? parseFloat(value) || 0 : value
          newItem.quantity = qty
          newItem.total = qty * newItem.unitPrice
        } else if (field === 'unitPrice') {
          const price = typeof value === 'string' ? parseFloat(value) || 0 : value
          newItem.unitPrice = price
          newItem.total = newItem.quantity * price
        }

        return newItem
      })

      onChange(updated)
    },
    [items, onChange]
  )

  const removeItem = useCallback(
    (index: number) => {
      onChange(items.filter((_, i) => i !== index))
    },
    [items, onChange]
  )

  const addItem = useCallback(() => {
    onChange([
      ...items,
      { name: '', quantity: 1, unitPrice: 0, total: 0 },
    ])
  }, [items, onChange])

  return (
    <div className="space-y-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Producto</TableHead>
            <TableHead className="w-20 text-center">Cant.</TableHead>
            <TableHead className="w-28 text-right">Precio Unit.</TableHead>
            <TableHead className="w-28 text-right">Total</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={index}>
              <TableCell>
                <Input
                  value={item.name}
                  onChange={(e) => updateItem(index, 'name', e.target.value)}
                  className="h-7 text-sm"
                  placeholder="Nombre del producto..."
                />
              </TableCell>
              <TableCell>
                <Input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                  className="h-7 text-center text-sm"
                  min={0}
                  step={1}
                />
              </TableCell>
              <TableCell className="text-right">
                <span className="px-2 text-sm tabular-nums">
                  {formatCOP(item.unitPrice)}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <span className="px-2 text-sm font-medium tabular-nums">
                  {formatCOP(item.total)}
                </span>
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={() => removeItem(index)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-4">
                No hay items. Agrega uno manualmente.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Button
        variant="ghost"
        size="sm"
        className="gap-1 text-xs text-muted-foreground"
        onClick={addItem}
      >
        <Plus className="h-3 w-3" />
        Agregar item
      </Button>
    </div>
  )
}

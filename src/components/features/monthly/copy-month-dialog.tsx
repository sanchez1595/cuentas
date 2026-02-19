'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useCopyMonth } from '@/services/month-copy-service'
import { MONTHS } from '@/lib/constants'

interface CopyMonthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  targetYear: number
  targetMonth: number
}

export function CopyMonthDialog({
  open,
  onOpenChange,
  targetYear,
  targetMonth,
}: CopyMonthDialogProps) {
  const [includeAmounts, setIncludeAmounts] = useState(false)
  const copyMutation = useCopyMonth()

  // Calculate previous month
  const sourceMonth = targetMonth === 1 ? 12 : targetMonth - 1
  const sourceYear = targetMonth === 1 ? targetYear - 1 : targetYear
  const sourceLabel = `${MONTHS.find((m) => m.value === sourceMonth)?.label} ${sourceYear}`

  const handleCopy = () => {
    copyMutation.mutate(
      {
        sourceYear,
        sourceMonth,
        targetYear,
        targetMonth,
        includeAmounts,
      },
      {
        onSuccess: () => {
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Copiar mes anterior</DialogTitle>
          <DialogDescription>
            Se copiar&aacute;n los conceptos de{' '}
            <strong>{sourceLabel}</strong> al mes actual.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center space-x-2 py-4">
          <Checkbox
            id="include-amounts"
            checked={includeAmounts}
            onCheckedChange={(checked) => setIncludeAmounts(checked === true)}
          />
          <Label htmlFor="include-amounts" className="text-sm">
            Incluir montos (presupuestos y montos reales)
          </Label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleCopy} disabled={copyMutation.isPending}>
            {copyMutation.isPending ? 'Copiando...' : 'Copiar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

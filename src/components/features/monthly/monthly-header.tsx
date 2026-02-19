'use client'

import { ChevronLeft, ChevronRight, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCOP } from '@/hooks/use-currency'
import { MONTHS } from '@/lib/constants'
import { useMonthlySummary } from '@/services/summary-service'
import { cn } from '@/lib/utils'

interface MonthlyHeaderProps {
  year: number
  month: number
  onNavigate: (year: number, month: number) => void
  onCopyMonth: () => void
}

export function MonthlyHeader({
  year,
  month,
  onNavigate,
  onCopyMonth,
}: MonthlyHeaderProps) {
  const { data: response } = useMonthlySummary(year, month)
  const remaining = response?.data?.remaining ?? 0

  const monthLabel = MONTHS.find((m) => m.value === month)?.label ?? ''

  const goPrev = () => {
    if (month === 1) {
      onNavigate(year - 1, 12)
    } else {
      onNavigate(year, month - 1)
    }
  }

  const goNext = () => {
    if (month === 12) {
      onNavigate(year + 1, 1)
    } else {
      onNavigate(year, month + 1)
    }
  }

  return (
    <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={goPrev}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">
            {monthLabel} {year}
          </h1>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={goNext}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onCopyMonth}
            className="gap-2"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Copiar mes anterior</span>
          </Button>
          <div className="text-right">
            <span className="text-xs text-muted-foreground">Por asignar</span>
            <p
              className={cn(
                'text-xl font-bold tabular-nums',
                remaining >= 0 ? 'text-emerald-600' : 'text-red-600'
              )}
            >
              {formatCOP(remaining)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

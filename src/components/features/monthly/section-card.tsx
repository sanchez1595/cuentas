'use client'

import { useState, type ReactNode } from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SectionCardProps {
  title: string
  icon: LucideIcon
  color: string
  badge?: string
  total?: string
  children: ReactNode
  defaultOpen?: boolean
  className?: string
  headerAction?: ReactNode
}

export function SectionCard({
  title,
  icon: Icon,
  color,
  badge,
  total,
  children,
  defaultOpen = true,
  className,
  headerAction,
}: SectionCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <Card className={cn('overflow-hidden', className)} style={{ borderLeftColor: color, borderLeftWidth: '3px' }}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setIsOpen(!isOpen)}
            >
              <ChevronDown
                className={cn('h-4 w-4 transition-transform', !isOpen && '-rotate-90')}
              />
            </Button>
            <Icon className="h-4 w-4" style={{ color }} />
            <CardTitle className="text-base">{title}</CardTitle>
            {badge && (
              <Badge variant="secondary" className="text-xs">
                {badge}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {headerAction}
            {total && (
              <span className="text-sm font-semibold tabular-nums">{total}</span>
            )}
          </div>
        </div>
      </CardHeader>
      {isOpen && <CardContent className="pt-0">{children}</CardContent>}
    </Card>
  )
}

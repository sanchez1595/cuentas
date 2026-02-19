'use client'

import { useState, useRef, useCallback } from 'react'
import { Plus } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface AddItemRowProps {
  onAdd: (name: string) => void
  placeholder?: string
  className?: string
  colSpan?: number
}

export function AddItemRow({
  onAdd,
  placeholder = 'Agregar concepto...',
  className,
  colSpan = 1,
}: AddItemRowProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [name, setName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const startAdding = useCallback(() => {
    setIsAdding(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }, [])

  const submit = useCallback(() => {
    const trimmed = name.trim()
    if (trimmed) {
      onAdd(trimmed)
    }
    setName('')
    setIsAdding(false)
  }, [name, onAdd])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        submit()
      } else if (e.key === 'Escape') {
        setName('')
        setIsAdding(false)
      }
    },
    [submit],
  )

  if (isAdding) {
    return (
      <tr>
        <td colSpan={colSpan} className="px-2 py-1">
          <Input
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={submit}
            onKeyDown={handleKeyDown}
            className="h-7 text-sm"
            placeholder={placeholder}
          />
        </td>
      </tr>
    )
  }

  return (
    <tr>
      <td
        colSpan={colSpan}
        className={cn('px-2 py-1', className)}
      >
        <button
          onClick={startAdding}
          className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <Plus className="h-3 w-3" />
          {placeholder}
        </button>
      </td>
    </tr>
  )
}

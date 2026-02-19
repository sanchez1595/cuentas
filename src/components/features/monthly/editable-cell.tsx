'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { formatCOP, parseCOP } from '@/hooks/use-currency'

interface EditableCellProps {
  value: number
  onSave: (value: number) => void
  type?: 'currency' | 'text' | 'number'
  textValue?: string
  onSaveText?: (value: string) => void
  className?: string
  disabled?: boolean
  placeholder?: string
}

export function EditableCell({
  value,
  onSave,
  type = 'currency',
  textValue,
  onSaveText,
  className,
  disabled = false,
  placeholder,
}: EditableCellProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const startEditing = useCallback(() => {
    if (disabled) return
    if (type === 'text' || type === 'number') {
      setEditValue(textValue ?? String(value))
    } else {
      setEditValue(value === 0 ? '' : String(value))
    }
    setIsEditing(true)
  }, [disabled, type, textValue, value])

  const saveAndClose = useCallback(() => {
    setIsEditing(false)
    if (type === 'text' && onSaveText) {
      const trimmed = editValue.trim()
      if (trimmed && trimmed !== textValue) {
        onSaveText(trimmed)
      }
    } else {
      const parsed = type === 'currency' ? parseCOP(editValue) : parseFloat(editValue)
      const numValue = isNaN(parsed) ? 0 : parsed
      if (numValue !== value) {
        onSave(numValue)
      }
    }
  }, [editValue, onSave, onSaveText, textValue, type, value])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        saveAndClose()
      } else if (e.key === 'Escape') {
        setIsEditing(false)
      } else if (e.key === 'Tab') {
        saveAndClose()
      }
    },
    [saveAndClose],
  )

  if (isEditing) {
    return (
      <Input
        ref={inputRef}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={saveAndClose}
        onKeyDown={handleKeyDown}
        className={cn('h-7 px-2 text-sm', className)}
        placeholder={placeholder}
      />
    )
  }

  const displayValue =
    type === 'text'
      ? textValue ?? ''
      : type === 'currency'
        ? formatCOP(value)
        : String(value)

  return (
    <div
      onClick={startEditing}
      className={cn(
        'cursor-pointer rounded px-2 py-1 text-sm transition-colors hover:bg-muted',
        disabled && 'cursor-default opacity-50 hover:bg-transparent',
        !displayValue && 'text-muted-foreground',
        className,
      )}
    >
      {displayValue || placeholder || '\u2014'}
    </div>
  )
}

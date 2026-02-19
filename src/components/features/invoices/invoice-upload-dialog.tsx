'use client'

import { useState, useRef, useCallback, type DragEvent } from 'react'
import { Upload, FileImage, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Invoice } from '@/types/finance'

interface InvoiceUploadDialogProps {
  year: number
  month: number
  expenseType: 'fixed' | 'variable'
  onSuccess: (invoice: Invoice) => void
  trigger?: React.ReactNode
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function InvoiceUploadDialog({
  year,
  month,
  expenseType,
  onSuccess,
  trigger,
}: InvoiceUploadDialogProps) {
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const resetState = useCallback(() => {
    setFile(null)
    setIsDragging(false)
    setIsUploading(false)
  }, [])

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen)
      if (!nextOpen) {
        resetState()
      }
    },
    [resetState]
  )

  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile.type.startsWith('image/')) {
      toast.error('Archivo no valido', {
        description: 'Solo se aceptan imagenes (JPG, PNG, etc.)',
      })
      return
    }
    setFile(selectedFile)
  }, [])

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) {
        handleFileSelect(droppedFile)
      }
    },
    [handleFileSelect]
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0]
      if (selectedFile) {
        handleFileSelect(selectedFile)
      }
    },
    [handleFileSelect]
  )

  const handleUpload = useCallback(async () => {
    if (!file) return

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('year', String(year))
      formData.append('month', String(month))
      formData.append('expenseType', expenseType)

      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 210_000) // 3.5 min

      const res = await fetch('/api/invoices/upload', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      })

      clearTimeout(timer)

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        throw new Error(
          (errorData as { error?: string }).error || `Error ${res.status}: ${res.statusText}`
        )
      }

      const data = (await res.json()) as { data: Invoice }
      toast.success('Factura procesada exitosamente')
      onSuccess(data.data)
      setOpen(false)
      resetState()
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        toast.error('Timeout', { description: 'El procesamiento tardo demasiado. Intenta con una imagen mas pequena.' })
      } else {
        const message = error instanceof Error ? error.message : 'Error al procesar la factura'
        toast.error('Error al subir factura', { description: message })
      }
    } finally {
      setIsUploading(false)
    }
  }, [file, year, month, expenseType, onSuccess, resetState])

  const handleRemoveFile = useCallback(() => {
    setFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [])

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
            <Upload className="h-3.5 w-3.5" />
            Subir Factura
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Subir Factura</DialogTitle>
          <DialogDescription>
            Sube una imagen de tu factura y la AI extraera los datos automaticamente.
          </DialogDescription>
        </DialogHeader>

        {isUploading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Procesando factura...</p>
            <p className="text-xs text-muted-foreground">
              Extrayendo texto y estructurando datos (~20-30 segundos)
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {!file ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 transition-colors',
                  isDragging
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                )}
              >
                <div className="rounded-full bg-muted p-3">
                  <Upload className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium">
                    Arrastra una imagen aqui
                  </p>
                  <p className="text-xs text-muted-foreground">
                    o haz clic para seleccionar
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, WEBP (max 10MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleInputChange}
                />
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
                <div className="rounded-md bg-muted p-2">
                  <FileImage className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(file.size)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  onClick={handleRemoveFile}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => handleOpenChange(false)}>
                Cancelar
              </Button>
              <Button onClick={handleUpload} disabled={!file}>
                Procesar
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

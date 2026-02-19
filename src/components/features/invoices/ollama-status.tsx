'use client'

import { useQuery } from '@tanstack/react-query'
import { Badge } from '@/components/ui/badge'

export function OllamaStatus() {
  const { data, isLoading } = useQuery({
    queryKey: ['ollama-health'],
    queryFn: async () => {
      const res = await fetch('/api/ollama/health')
      return res.json() as Promise<{ running: boolean }>
    },
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  })

  if (isLoading) {
    return <Badge variant="outline">AI: Conectando...</Badge>
  }

  if (data?.running) {
    return (
      <Badge variant="outline" className="border-emerald-500 text-emerald-600">
        AI: Ollama activo
      </Badge>
    )
  }

  return <Badge variant="destructive">AI: Ollama no disponible</Badge>
}

import { redirect } from 'next/navigation'

export default function ResumenPage() {
  redirect(`/resumen/${new Date().getFullYear()}`)
}

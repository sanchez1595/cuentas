import { redirect } from 'next/navigation'

export default function MesPage() {
  const now = new Date()
  redirect(`/mes/${now.getFullYear()}/${now.getMonth() + 1}`)
}

import {
  LayoutDashboard,
  Calendar,
  ArrowRightLeft,
  BarChart3,
  PiggyBank,
  CreditCard,
  type LucideIcon,
} from 'lucide-react'

// Types for navigation items
export interface NavItem {
  title: string
  url: string
  icon: LucideIcon
  isActive?: boolean
  items?: NavSubItem[]
}

export interface NavSubItem {
  title: string
  url: string
}

export interface NavProject {
  name: string
  url: string
  icon: LucideIcon
}

export interface NavSecondaryItem {
  title: string
  url: string
  icon: LucideIcon
}

// Main navigation items with collapsible sub-items
export const navMain: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: LayoutDashboard,
    isActive: true,
  },
  {
    title: 'Control Mensual',
    url: '/mes',
    icon: Calendar,
    items: [
      { title: 'Enero', url: '/mes/2026/1' },
      { title: 'Febrero', url: '/mes/2026/2' },
      { title: 'Marzo', url: '/mes/2026/3' },
      { title: 'Abril', url: '/mes/2026/4' },
      { title: 'Mayo', url: '/mes/2026/5' },
      { title: 'Junio', url: '/mes/2026/6' },
      { title: 'Julio', url: '/mes/2026/7' },
      { title: 'Agosto', url: '/mes/2026/8' },
      { title: 'Septiembre', url: '/mes/2026/9' },
      { title: 'Octubre', url: '/mes/2026/10' },
      { title: 'Noviembre', url: '/mes/2026/11' },
      { title: 'Diciembre', url: '/mes/2026/12' },
    ],
  },
  {
    title: 'Asignacion',
    url: '/asignacion',
    icon: ArrowRightLeft,
  },
  {
    title: 'Resumen Anual',
    url: '/resumen',
    icon: BarChart3,
    items: [
      { title: '2026', url: '/resumen/2026' },
      { title: '2025', url: '/resumen/2025' },
    ],
  },
  {
    title: 'Ahorros',
    url: '/ahorros',
    icon: PiggyBank,
  },
  {
    title: 'Deudas',
    url: '/deudas',
    icon: CreditCard,
  },
]

// Projects section (empty for finance app)
export const navProjects: NavProject[] = []

// Secondary navigation (empty for finance app)
export const navSecondary: NavSecondaryItem[] = []

// App branding configuration
export const appBranding = {
  name: 'Cuentas',
  subtitle: 'Finanzas Personales',
  logo: '/images/logo.svg',
}

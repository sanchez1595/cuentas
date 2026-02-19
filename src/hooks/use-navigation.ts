'use client'

import { useTranslations } from 'next-intl'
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

export interface AppBranding {
  name: string
  subtitle: string
  logo: string
}

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

/**
 * Generate sub-items for all 12 months of the current year.
 * Each item has format "{MonthName}" and points to "/mes/{year}/{month}".
 */
function getAllMonthsOfYear(): NavSubItem[] {
  const year = new Date().getFullYear()

  return MONTH_NAMES.map((name, index) => ({
    title: name,
    url: `/mes/${year}/${index + 1}`,
  }))
}

export function useNavigation() {
  const t = useTranslations('navigation')

  // Main navigation items with collapsible sub-items
  const navMain: NavItem[] = [
    {
      title: t('sidebar.dashboard'),
      url: '/dashboard',
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: t('sidebar.monthlyControl'),
      url: '/mes',
      icon: Calendar,
      items: getAllMonthsOfYear(),
    },
    {
      title: t('sidebar.allocation'),
      url: '/asignacion',
      icon: ArrowRightLeft,
    },
    {
      title: t('sidebar.annualSummary'),
      url: '/resumen',
      icon: BarChart3,
      items: [
        { title: '2026', url: '/resumen/2026' },
        { title: '2025', url: '/resumen/2025' },
      ],
    },
    {
      title: t('sidebar.savings'),
      url: '/ahorros',
      icon: PiggyBank,
    },
    {
      title: t('sidebar.debts'),
      url: '/deudas',
      icon: CreditCard,
    },
  ]

  // Projects section (empty for finance app)
  const navProjects: NavProject[] = []

  // Secondary navigation (empty for finance app)
  const navSecondary: NavSecondaryItem[] = []

  // App branding configuration
  const appBranding: AppBranding = {
    name: t('branding.name'),
    subtitle: t('branding.subtitle'),
    logo: '/images/logo.svg',
  }

  // Labels
  const platformLabel = t('labels.platform')
  const projectsLabel = ''

  // Project menu actions (kept for interface compatibility, but empty)
  const projectActions = {
    viewProject: '',
    shareProject: '',
    deleteProject: '',
    more: '',
  }

  return {
    navMain,
    navProjects,
    navSecondary,
    appBranding,
    platformLabel,
    projectsLabel,
    projectActions,
  }
}

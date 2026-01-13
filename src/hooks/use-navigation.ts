'use client'

import { useTranslations } from 'next-intl'
import {
  BookOpen,
  Bot,
  Frame,
  LifeBuoy,
  Map,
  PieChart,
  Send,
  Settings2,
  SquareTerminal,
  LayoutDashboard,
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
      title: t('sidebar.playground'),
      url: '#',
      icon: SquareTerminal,
      items: [
        { title: t('sidebar.history'), url: '#' },
        { title: t('sidebar.starred'), url: '#' },
        { title: t('sidebar.settings'), url: '#' },
      ],
    },
    {
      title: t('sidebar.models'),
      url: '#',
      icon: Bot,
      items: [
        { title: t('sidebar.genesis'), url: '#' },
        { title: t('sidebar.explorer'), url: '#' },
        { title: t('sidebar.quantum'), url: '#' },
      ],
    },
    {
      title: t('sidebar.documentation'),
      url: '#',
      icon: BookOpen,
      items: [
        { title: t('sidebar.introduction'), url: '#' },
        { title: t('sidebar.getStarted'), url: '#' },
        { title: t('sidebar.tutorials'), url: '#' },
        { title: t('sidebar.changelog'), url: '#' },
      ],
    },
    {
      title: t('sidebar.settings'),
      url: '#',
      icon: Settings2,
      items: [
        { title: t('sidebar.general'), url: '#' },
        { title: t('sidebar.team'), url: '#' },
        { title: t('sidebar.billing'), url: '#' },
        { title: t('sidebar.limits'), url: '#' },
      ],
    },
  ]

  // Projects section
  const navProjects: NavProject[] = [
    { name: t('projects.designEngineering'), url: '#', icon: Frame },
    { name: t('projects.salesMarketing'), url: '#', icon: PieChart },
    { name: t('projects.travel'), url: '#', icon: Map },
  ]

  // Secondary navigation (footer area)
  const navSecondary: NavSecondaryItem[] = [
    { title: t('secondary.support'), url: '#', icon: LifeBuoy },
    { title: t('secondary.feedback'), url: '#', icon: Send },
  ]

  // App branding configuration
  const appBranding: AppBranding = {
    name: t('branding.name'),
    subtitle: t('branding.subtitle'),
    logo: '/images/logo.svg',
  }

  // Labels
  const platformLabel = t('labels.platform')
  const projectsLabel = t('labels.projects')

  // Project menu actions
  const projectActions = {
    viewProject: t('projectActions.viewProject'),
    shareProject: t('projectActions.shareProject'),
    deleteProject: t('projectActions.deleteProject'),
    more: t('projectActions.more'),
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

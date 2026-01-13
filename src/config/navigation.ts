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

// Main navigation items with collapsible sub-items
export const navMain: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: LayoutDashboard,
    isActive: true,
  },
  {
    title: 'Playground',
    url: '#',
    icon: SquareTerminal,
    items: [
      { title: 'History', url: '#' },
      { title: 'Starred', url: '#' },
      { title: 'Settings', url: '#' },
    ],
  },
  {
    title: 'Models',
    url: '#',
    icon: Bot,
    items: [
      { title: 'Genesis', url: '#' },
      { title: 'Explorer', url: '#' },
      { title: 'Quantum', url: '#' },
    ],
  },
  {
    title: 'Documentation',
    url: '#',
    icon: BookOpen,
    items: [
      { title: 'Introduction', url: '#' },
      { title: 'Get Started', url: '#' },
      { title: 'Tutorials', url: '#' },
      { title: 'Changelog', url: '#' },
    ],
  },
  {
    title: 'Settings',
    url: '#',
    icon: Settings2,
    items: [
      { title: 'General', url: '#' },
      { title: 'Team', url: '#' },
      { title: 'Billing', url: '#' },
      { title: 'Limits', url: '#' },
    ],
  },
]

// Projects section
export const navProjects: NavProject[] = [
  { name: 'Design Engineering', url: '#', icon: Frame },
  { name: 'Sales & Marketing', url: '#', icon: PieChart },
  { name: 'Travel', url: '#', icon: Map },
]

// Secondary navigation (footer area)
export const navSecondary: NavSecondaryItem[] = [
  { title: 'Support', url: '#', icon: LifeBuoy },
  { title: 'Feedback', url: '#', icon: Send },
]

// App branding configuration
export const appBranding = {
  name: 'Marketing Hub',
  subtitle: 'Enterprise',
  logo: '/images/logo.svg',
}

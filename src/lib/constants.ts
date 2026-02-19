/**
 * Application Constants
 * Centralized configuration values for the personal finance app.
 */

import type { ExpenseType, SectionType } from '@/types/finance';

// =============================================
// MONTHS
// =============================================

export const MONTHS: { value: number; label: string }[] = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
];

// =============================================
// EXPENSE TYPES
// =============================================

export const EXPENSE_TYPES: { value: ExpenseType; label: string; color: string }[] = [
  { value: 'Necesidades', label: 'Necesidades', color: '#3B82F6' },
  { value: 'Deseos', label: 'Deseos', color: '#F59E0B' },
];

// =============================================
// DEFAULT CATEGORIES
// =============================================

export const DEFAULT_CATEGORIES: {
  name: string;
  type: 'fixed' | 'variable';
  color: string;
  icon: string;
}[] = [
  { name: 'Hogar', type: 'fixed', color: '#3B82F6', icon: 'Home' },
  { name: 'Suscripciones', type: 'fixed', color: '#8B5CF6', icon: 'CreditCard' },
  { name: 'Transporte', type: 'fixed', color: '#06B6D4', icon: 'Car' },
  { name: 'Salud', type: 'fixed', color: '#EF4444', icon: 'Heart' },
  { name: 'Educacion', type: 'fixed', color: '#F97316', icon: 'GraduationCap' },
  { name: 'Alimentacion', type: 'variable', color: '#22C55E', icon: 'UtensilsCrossed' },
  { name: 'Entretenimiento', type: 'variable', color: '#EC4899', icon: 'Gamepad2' },
  { name: 'Mascotas', type: 'variable', color: '#A855F7', icon: 'PawPrint' },
  { name: 'Personal', type: 'variable', color: '#14B8A6', icon: 'User' },
  { name: 'Deudas', type: 'fixed', color: '#DC2626', icon: 'Landmark' },
  { name: 'Ocio', type: 'variable', color: '#F59E0B', icon: 'PartyPopper' },
  { name: 'Innecesarios', type: 'variable', color: '#6B7280', icon: 'ShoppingBag' },
];

// =============================================
// INCOME COLORS
// =============================================

export const INCOME_COLORS: string[] = [
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
];

// =============================================
// SECTION COLORS
// =============================================

export const SECTION_COLORS: Record<SectionType, string> = {
  income: '#10B981', // Emerald
  fixedExpenses: '#F97316', // Orange
  variableExpenses: '#F59E0B', // Amber
  savings: '#3B82F6', // Blue
  investments: '#8B5CF6', // Purple
  debts: '#EF4444', // Red
};

// =============================================
// SECTION LABELS
// =============================================

export const SECTION_LABELS: Record<SectionType, string> = {
  income: 'Ingresos',
  fixedExpenses: 'Gastos Fijos',
  variableExpenses: 'Gastos Variables',
  savings: 'Ahorros',
  investments: 'Inversiones',
  debts: 'Deudas',
};

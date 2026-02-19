import { z } from 'zod';

// =============================================
// CREATE SAVINGS GOAL
// =============================================

export const createSavingsGoalSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  targetAmount: z.number().positive('El monto objetivo debe ser mayor a 0'),
  currentAmount: z.number().min(0, 'El monto actual no puede ser negativo').optional().default(0),
  startDate: z.coerce.date({ error: 'La fecha de inicio es requerida' }),
  endDate: z.coerce.date({ error: 'La fecha final es requerida' }),
});

export type CreateSavingsGoalFormData = z.infer<typeof createSavingsGoalSchema>;

// =============================================
// CREATE MONTHLY SAVING
// =============================================

export const createMonthlySavingSchema = z.object({
  year: z.number().int().min(2020, 'Año inválido').max(2100, 'Año inválido'),
  month: z.number().int().min(1, 'Mes inválido').max(12, 'Mes inválido'),
  savingsGoalId: z.string().min(1, 'La meta de ahorro es requerida'),
  budgetAmount: z.number().positive('El monto presupuestado debe ser mayor a 0'),
});

export type CreateMonthlySavingFormData = z.infer<typeof createMonthlySavingSchema>;

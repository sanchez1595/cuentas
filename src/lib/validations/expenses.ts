import { z } from 'zod';

const expenseTypeEnum = z.enum(['Necesidades', 'Deseos']);

// =============================================
// CREATE FIXED EXPENSE
// =============================================

export const createFixedExpenseSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  budget: z.number().positive('El presupuesto debe ser mayor a 0'),
  actual: z.number().min(0, 'El gasto real no puede ser negativo').optional().default(0),
  type: expenseTypeEnum,
  category: z.string().min(1, 'La categoria es requerida'),
  year: z.number().int().min(2020, 'Año inválido').max(2100, 'Año inválido'),
  month: z.number().int().min(1, 'Mes inválido').max(12, 'Mes inválido'),
});

export type CreateFixedExpenseFormData = z.infer<typeof createFixedExpenseSchema>;

// =============================================
// CREATE VARIABLE EXPENSE
// =============================================

export const createVariableExpenseSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  budget: z.number().positive('El presupuesto debe ser mayor a 0'),
  actual: z.number().min(0, 'El gasto real no puede ser negativo').optional().default(0),
  type: expenseTypeEnum,
  category: z.string().min(1, 'La categoria es requerida'),
  year: z.number().int().min(2020, 'Año inválido').max(2100, 'Año inválido'),
  month: z.number().int().min(1, 'Mes inválido').max(12, 'Mes inválido'),
});

export type CreateVariableExpenseFormData = z.infer<typeof createVariableExpenseSchema>;

// =============================================
// UPDATE EXPENSE (shared for both fixed and variable)
// =============================================

export const updateExpenseSchema = createFixedExpenseSchema.partial();

export type UpdateExpenseFormData = z.infer<typeof updateExpenseSchema>;

import { z } from 'zod';

// =============================================
// CREATE INCOME
// =============================================

export const createIncomeSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  amount: z.number().positive('El monto debe ser mayor a 0'),
  year: z.number().int().min(2020, 'Año inválido').max(2100, 'Año inválido'),
  month: z.number().int().min(1, 'Mes inválido').max(12, 'Mes inválido'),
  color: z.string().optional(),
  isPaid: z.boolean().optional(),
});

export type CreateIncomeFormData = z.infer<typeof createIncomeSchema>;

// =============================================
// UPDATE INCOME
// =============================================

export const updateIncomeSchema = createIncomeSchema.partial();

export type UpdateIncomeFormData = z.infer<typeof updateIncomeSchema>;

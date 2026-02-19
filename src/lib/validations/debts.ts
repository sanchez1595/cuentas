import { z } from 'zod';

// =============================================
// CREATE DEBT
// =============================================

export const createDebtSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  principalAmount: z.number().positive('El monto principal debe ser mayor a 0'),
  annualInterestRate: z
    .number()
    .min(0, 'La tasa de interes no puede ser negativa')
    .max(1, 'La tasa de interes debe estar entre 0 y 1 (ej: 0.12 para 12%)'),
  totalMonths: z.number().int().positive('El plazo en meses debe ser mayor a 0'),
  monthlyPayment: z.number().positive('La cuota mensual debe ser mayor a 0'),
  currentBalance: z.number().min(0, 'El saldo actual no puede ser negativo'),
});

export type CreateDebtFormData = z.infer<typeof createDebtSchema>;

// =============================================
// CREATE MONTHLY DEBT PAYMENT
// =============================================

export const createMonthlyDebtPaymentSchema = z.object({
  year: z.number().int().min(2020, 'Año inválido').max(2100, 'Año inválido'),
  month: z.number().int().min(1, 'Mes inválido').max(12, 'Mes inválido'),
  debtId: z.string().min(1, 'La deuda es requerida'),
  budgetAmount: z.number().positive('El monto presupuestado debe ser mayor a 0'),
});

export type CreateMonthlyDebtPaymentFormData = z.infer<typeof createMonthlyDebtPaymentSchema>;

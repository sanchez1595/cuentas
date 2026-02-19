/**
 * Financial Calculations
 * Pure utility functions for financial math used throughout the app.
 */

import { differenceInCalendarDays, differenceInCalendarMonths } from 'date-fns';

/**
 * Convert an annual interest rate to a monthly interest rate.
 * @param annualRate - Annual rate as a decimal (e.g., 0.12 for 12%)
 * @returns Monthly rate as a decimal
 */
export function monthlyInterestRate(annualRate: number): number {
  return annualRate / 12;
}

/**
 * Calculate the monthly payment for a standard loan (amortization formula).
 * Uses the formula: M = P * [r(1+r)^n] / [(1+r)^n - 1]
 * @param principal - Loan principal amount
 * @param annualRate - Annual interest rate as a decimal (e.g., 0.12 for 12%)
 * @param months - Total number of monthly payments
 * @returns Monthly payment amount
 */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number,
): number {
  if (principal <= 0 || months <= 0) return 0;
  if (annualRate === 0) return principal / months;

  const r = monthlyInterestRate(annualRate);
  const factor = Math.pow(1 + r, months);
  return principal * ((r * factor) / (factor - 1));
}

/**
 * Calculate the number of calendar days remaining until a target date.
 * @param endDate - Target end date
 * @returns Number of days remaining (0 if date is past)
 */
export function daysRemaining(endDate: Date): number {
  const days = differenceInCalendarDays(endDate, new Date());
  return Math.max(0, days);
}

/**
 * Calculate the number of calendar months remaining until a target date.
 * @param endDate - Target end date
 * @returns Number of months remaining (0 if date is past)
 */
export function monthsRemaining(endDate: Date): number {
  const months = differenceInCalendarMonths(endDate, new Date());
  return Math.max(0, months);
}

/**
 * Calculate the daily savings needed to reach a remaining amount by a target date.
 * @param remaining - Remaining amount to save
 * @param endDate - Target end date
 * @returns Daily savings amount needed (0 if date is past or remaining is 0)
 */
export function dailySavingsNeeded(remaining: number, endDate: Date): number {
  if (remaining <= 0) return 0;
  const days = daysRemaining(endDate);
  if (days <= 0) return 0;
  return remaining / days;
}

/**
 * Calculate the monthly savings needed to reach a remaining amount by a target date.
 * @param remaining - Remaining amount to save
 * @param endDate - Target end date
 * @returns Monthly savings amount needed (0 if date is past or remaining is 0)
 */
export function monthlySavingsNeeded(remaining: number, endDate: Date): number {
  if (remaining <= 0) return 0;
  const months = monthsRemaining(endDate);
  if (months <= 0) return 0;
  return remaining / months;
}

/**
 * Calculate the budget remaining after allocations.
 * @param totalIncome - Total income amount
 * @param totalAllocated - Total amount allocated to expenses/savings/investments/debts
 * @returns Remaining budget (can be negative if over-allocated)
 */
export function calculateBudgetRemaining(totalIncome: number, totalAllocated: number): number {
  return totalIncome - totalAllocated;
}

/**
 * Calculate progress as a percentage (0-100).
 * @param current - Current amount achieved
 * @param target - Target amount
 * @returns Percentage progress, clamped between 0 and 100
 */
export function calculateProgress(current: number, target: number): number {
  if (target <= 0) return 0;
  const progress = (current / target) * 100;
  return Math.min(100, Math.max(0, progress));
}

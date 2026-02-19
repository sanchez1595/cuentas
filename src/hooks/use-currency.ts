/**
 * Currency Formatting Utilities
 * Provides COP (Colombian Peso) formatting and parsing for both
 * client components (via hook) and server components (via direct exports).
 */

import { useCallback, useMemo } from 'react';

/**
 * Format a number as Colombian Pesos (COP).
 * Example: 1950000 -> "$ 1.950.000"
 * @param amount - The numeric amount to format
 * @returns Formatted COP string
 */
export function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Parse a COP-formatted string back to a number.
 * Handles formats like "$ 1.950.000", "$1.950.000", "1.950.000", "1950000"
 * @param value - The formatted string to parse
 * @returns The numeric value, or 0 if parsing fails
 */
export function parseCOP(value: string): number {
  if (!value) return 0;

  // Remove currency symbol, spaces, and thousand separators (dots in es-CO)
  const cleaned = value
    .replace(/[^0-9,.-]/g, '') // Keep only digits, comma, dot, minus
    .replace(/\./g, '') // Remove thousand separator dots
    .replace(',', '.'); // Convert decimal comma to decimal point

  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * React hook that provides memoized currency formatting utilities.
 * Use this in client components for optimal performance.
 *
 * @example
 * ```tsx
 * const { formatCOP, parseCOP } = useCurrency();
 * return <span>{formatCOP(1950000)}</span>; // "$ 1.950.000"
 * ```
 */
export function useCurrency() {
  const memoizedFormatCOP = useCallback((amount: number) => formatCOP(amount), []);
  const memoizedParseCOP = useCallback((value: string) => parseCOP(value), []);

  return useMemo(
    () => ({
      formatCOP: memoizedFormatCOP,
      parseCOP: memoizedParseCOP,
    }),
    [memoizedFormatCOP, memoizedParseCOP],
  );
}

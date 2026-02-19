/**
 * Finance Types
 * TypeScript types for the personal finance app, matching the Prisma schema.
 */

// =============================================
// EXPENSE TYPE
// =============================================

export type ExpenseType = 'Necesidades' | 'Deseos';

// =============================================
// BASE MODELS (matching Prisma schema)
// =============================================

export interface Income {
  id: string;
  year: number;
  month: number;
  name: string;
  amount: number;
  color: string;
  isPaid: boolean;
  order: number;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  allocations?: IncomeAllocation[];
  children?: Income[];
}

export interface FixedExpense {
  id: string;
  year: number;
  month: number;
  name: string;
  budget: number;
  actual: number;
  type: ExpenseType;
  category: string;
  isPaid: boolean;
  order: number;
  parentId: string | null;
  invoiceId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: FixedExpense[];
}

export interface VariableExpense {
  id: string;
  year: number;
  month: number;
  name: string;
  budget: number;
  actual: number;
  type: ExpenseType;
  category: string;
  isPaid: boolean;
  order: number;
  parentId: string | null;
  invoiceId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: VariableExpense[];
}

export interface IncomeAllocation {
  id: string;
  incomeId: string;
  income?: Income;
  expenseType: 'fixed' | 'variable' | 'saving' | 'investment' | 'debt';
  expenseId: string;
  amount: number;
  createdAt: Date;
}

export interface MonthlySaving {
  id: string;
  year: number;
  month: number;
  savingsGoalId: string | null;
  savingsGoal?: SavingsGoal;
  budgetAmount: number;
  actualAmount: number;
  isPaid: boolean;
  order: number;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: MonthlySaving[];
}

export interface MonthlyInvestment {
  id: string;
  year: number;
  month: number;
  name: string;
  budget: number;
  isPaid: boolean;
  order: number;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: MonthlyInvestment[];
}

export interface MonthlyDebtPayment {
  id: string;
  year: number;
  month: number;
  debtId: string;
  debt?: Debt;
  budgetAmount: number;
  actualAmount: number;
  isPaid: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  contributions?: MonthlySaving[];
}

export interface Debt {
  id: string;
  name: string;
  principalAmount: number;
  annualInterestRate: number;
  totalMonths: number;
  monthlyPayment: number;
  currentBalance: number;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  payments?: MonthlyDebtPayment[];
}

export interface Category {
  id: string;
  name: string;
  type: 'fixed' | 'variable';
  color: string | null;
  icon: string | null;
  order: number;
}

// =============================================
// CREATE INPUT TYPES (omit id, createdAt, updatedAt)
// =============================================

export type CreateIncomeInput = Omit<Income, 'id' | 'createdAt' | 'updatedAt' | 'allocations'>;

export type UpdateIncomeInput = Partial<CreateIncomeInput>;

export type CreateFixedExpenseInput = Omit<FixedExpense, 'id' | 'createdAt' | 'updatedAt' | 'children'>;

export type UpdateFixedExpenseInput = Partial<CreateFixedExpenseInput>;

export type CreateVariableExpenseInput = Omit<VariableExpense, 'id' | 'createdAt' | 'updatedAt' | 'children'>;

export type UpdateVariableExpenseInput = Partial<CreateVariableExpenseInput>;

export type CreateIncomeAllocationInput = Omit<IncomeAllocation, 'id' | 'createdAt' | 'income'>;

export type UpdateIncomeAllocationInput = Partial<CreateIncomeAllocationInput>;

export type CreateMonthlySavingInput = Omit<
  MonthlySaving,
  'id' | 'createdAt' | 'updatedAt' | 'savingsGoal'
>;

export type UpdateMonthlySavingInput = Partial<CreateMonthlySavingInput>;

export type CreateMonthlyInvestmentInput = Omit<
  MonthlyInvestment,
  'id' | 'createdAt' | 'updatedAt'
>;

export type UpdateMonthlyInvestmentInput = Partial<CreateMonthlyInvestmentInput>;

export type CreateMonthlyDebtPaymentInput = Omit<
  MonthlyDebtPayment,
  'id' | 'createdAt' | 'updatedAt' | 'debt'
>;

export type UpdateMonthlyDebtPaymentInput = Partial<CreateMonthlyDebtPaymentInput>;

export type CreateSavingsGoalInput = Omit<
  SavingsGoal,
  'id' | 'createdAt' | 'updatedAt' | 'contributions'
>;

export type UpdateSavingsGoalInput = Partial<CreateSavingsGoalInput>;

export type CreateDebtInput = Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'payments'>;

export type UpdateDebtInput = Partial<CreateDebtInput>;

export type CreateCategoryInput = Omit<Category, 'id'>;

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

// =============================================
// COMPOSITE TYPES
// =============================================

/** All financial data for a specific month */
export interface MonthlyData {
  year: number;
  month: number;
  incomes: Income[];
  fixedExpenses: FixedExpense[];
  variableExpenses: VariableExpense[];
  savings: MonthlySaving[];
  investments: MonthlyInvestment[];
  debtPayments: MonthlyDebtPayment[];
  allocations: IncomeAllocation[];
}

/** Summary totals for a single month */
export interface MonthlySummary {
  year: number;
  month: number;
  totalIncome: number;
  totalFixedExpensesBudget: number;
  totalFixedExpensesActual: number;
  totalVariableExpensesBudget: number;
  totalVariableExpensesActual: number;
  totalSavingsBudget: number;
  totalSavingsActual: number;
  totalInvestments: number;
  totalDebtPaymentsBudget: number;
  totalDebtPaymentsActual: number;
  totalAllocated: number;
  remaining: number;
}

/** Annual summary with monthly breakdowns */
export interface AnnualSummary {
  year: number;
  months: MonthlySummary[];
  totals: {
    totalIncome: number;
    totalFixedExpenses: number;
    totalVariableExpenses: number;
    totalSavings: number;
    totalInvestments: number;
    totalDebtPayments: number;
    totalAllocated: number;
    totalRemaining: number;
  };
  averages: {
    avgMonthlyIncome: number;
    avgMonthlyExpenses: number;
    avgMonthlySavings: number;
    avgMonthlyInvestments: number;
  };
}

// =============================================
// SECTION TYPES (for UI organization)
// =============================================

export type SectionType =
  | 'income'
  | 'fixedExpenses'
  | 'variableExpenses'
  | 'savings'
  | 'investments'
  | 'debts';

// =============================================
// INVOICE TYPES
// =============================================

export interface Invoice {
  id: string;
  year: number;
  month: number;
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  merchantName: string;
  invoiceDate: Date;
  totalAmount: number;
  extractedData: string;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceLineItem {
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceExtractionResult {
  merchantName: string;
  invoiceDate: string;
  lineItems: InvoiceLineItem[];
  total: number;
  currency: string;
}

export type CreateExpensesFromInvoiceInput = {
  invoiceId: string;
  expenseType: 'fixed' | 'variable';
  type: ExpenseType;
  category: string;
  parentId?: string; // existing parent, or null to create new
  lineItems: { name: string; amount: number }[];
};

// API services barrel export

// Income
export {
  incomeKeys,
  useIncomes,
  useCreateIncome,
  useUpdateIncome,
  useDeleteIncome,
} from './income-service';

// Fixed Expenses
export {
  fixedExpenseKeys,
  useFixedExpenses,
  useCreateFixedExpense,
  useUpdateFixedExpense,
  useDeleteFixedExpense,
} from './fixed-expenses-service';

// Variable Expenses
export {
  variableExpenseKeys,
  useVariableExpenses,
  useCreateVariableExpense,
  useUpdateVariableExpense,
  useDeleteVariableExpense,
} from './variable-expenses-service';

// Allocations
export {
  allocationKeys,
  type AllocationParams,
  useAllocations,
  useCreateAllocation,
  useUpdateAllocation,
  useDeleteAllocation,
} from './allocation-service';

// Monthly Savings
export {
  monthlySavingKeys,
  useMonthlySavings,
  useCreateMonthlySaving,
  useUpdateMonthlySaving,
  useDeleteMonthlySaving,
} from './monthly-savings-service';

// Monthly Investments
export {
  monthlyInvestmentKeys,
  useMonthlyInvestments,
  useCreateMonthlyInvestment,
  useUpdateMonthlyInvestment,
  useDeleteMonthlyInvestment,
} from './monthly-investments-service';

// Monthly Debt Payments
export {
  monthlyDebtPaymentKeys,
  useMonthlyDebtPayments,
  useCreateMonthlyDebtPayment,
  useUpdateMonthlyDebtPayment,
  useDeleteMonthlyDebtPayment,
} from './monthly-debt-payments-service';

// Savings Goals
export {
  savingsGoalKeys,
  useSavingsGoals,
  useSavingsGoal,
  useCreateSavingsGoal,
  useUpdateSavingsGoal,
  useDeleteSavingsGoal,
} from './savings-goals-service';

// Debts
export {
  debtKeys,
  useDebts,
  useDebt,
  useCreateDebt,
  useUpdateDebt,
  useDeleteDebt,
} from './debts-service';

// Summary
export {
  summaryKeys,
  useMonthlySummary,
} from './summary-service';

// Annual Summary
export {
  type AnnualMonthData,
  type AnnualSummaryData,
  annualSummaryKeys,
  useAnnualSummary,
} from './annual-summary-service';

// Month Copy
export {
  type CopyMonthInput,
  useCopyMonth,
} from './month-copy-service';

// Invoices
export {
  invoiceKeys,
  useInvoices,
  useUploadInvoice,
  useCreateExpensesFromInvoice,
  useDeleteInvoice,
  useOllamaHealth,
} from './invoice-service';

// Example (template reference)
export {
  type Example,
  type CreateExampleInput,
  type UpdateExampleInput,
  type ExampleFilters,
  exampleKeys,
  useExamples,
  useExample,
  useCreateExample,
  useUpdateExample,
  useDeleteExample,
  prefetchExamples,
  prefetchExample,
  exampleService,
} from './example-service';

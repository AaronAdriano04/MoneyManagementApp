export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string; // ISO date string (YYYY-MM-DD)
  type: TransactionType;
  amount: number; // positive number
  category: string;
  note?: string;
}

export interface Filters {
  dateFrom?: string; // inclusive YYYY-MM-DD
  dateTo?: string;   // inclusive YYYY-MM-DD
  types?: TransactionType[];
  categories?: string[];
  text?: string; // search in note/category
}

export const DEFAULT_EXPENSE_CATEGORIES: string[] = [
  'Rent',
  'Utilities',
  'Groceries',
  'Transport',
  'Dining',
  'Entertainment',
  'Health',
  'Education',
  'Shopping',
  'Travel',
  'Taxes',
  'Other',
];

export const DEFAULT_INCOME_CATEGORIES: string[] = [
  'Salary',
  'Bonus',
  'Interest',
  'Dividends',
  'Gift',
  'Refund',
  'Other',
];

import dayjs from 'dayjs';
import { nanoid } from 'nanoid';
import type { Transaction } from './types';
import { DEFAULT_EXPENSE_CATEGORIES } from './types';

const STORAGE_KEY = 'money-manager/transactions/v1';

export function loadTransactions(): Transaction[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Transaction[];
    // basic validation
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTransaction);
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

export function clearTransactions(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

function isValidTransaction(t: any): t is Transaction {
  return (
    t &&
    typeof t.id === 'string' &&
    typeof t.date === 'string' &&
    (t.type === 'income' || t.type === 'expense') &&
    typeof t.amount === 'number' &&
    t.amount >= 0 &&
    typeof t.category === 'string'
  );
}

export function seedTransactionsIfEmpty(): Transaction[] {
  const existing = loadTransactions();
  if (existing.length > 0) return existing;

  const today = dayjs();
  const monthsBack = 6;
  const seeded: Transaction[] = [];

  // Create some synthetic income and expense data across last months
  for (let m = monthsBack; m >= 0; m -= 1) {
    const baseDate = today.subtract(m, 'month');

    // One salary per month
    seeded.push({
      id: nanoid(),
      date: baseDate.date(1).format('YYYY-MM-DD'),
      type: 'income',
      amount: 3000 + (m % 2) * 200,
      category: 'Salary',
      note: 'Monthly salary',
    });

    // Random other incomes
    if (m % 3 === 0) {
      seeded.push({
        id: nanoid(),
        date: baseDate.date(15).format('YYYY-MM-DD'),
        type: 'income',
        amount: 120 + (m % 5) * 15,
        category: 'Interest',
        note: 'Savings interest',
      });
    }

    // Several expenses per month
    const expenseCategories = DEFAULT_EXPENSE_CATEGORIES.slice(0, 8);
    for (let i = 0; i < expenseCategories.length; i += 1) {
      const day = 3 + i * 3;
      seeded.push({
        id: nanoid(),
        date: baseDate.date(Math.min(day, baseDate.daysInMonth())).format('YYYY-MM-DD'),
        type: 'expense',
        amount: Math.round(20 + (i + m) * 7.5),
        category: expenseCategories[i],
        note: undefined,
      });
    }

    // Rent
    seeded.push({
      id: nanoid(),
      date: baseDate.date(5).format('YYYY-MM-DD'),
      type: 'expense',
      amount: 1200,
      category: 'Rent',
      note: 'Apartment rent',
    });
  }

  saveTransactions(seeded);
  return seeded;
}

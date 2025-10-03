import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { nanoid } from 'nanoid';
import type { Transaction, Filters, TransactionType } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from '../types';
import { saveTransactions, seedTransactionsIfEmpty, clearTransactions } from '../storage';

interface Totals {
  income: number;
  expense: number;
  balance: number;
}

interface TransactionsContextValue {
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  filters: Filters;
  setFilters: (f: Filters) => void;

  addTransaction: (input: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  clearAllData: () => void;

  importFromJSON: (json: string) => { ok: boolean; error?: string };
  exportToJSON: () => string;

  totals: Totals;
  categoriesByType: (type: TransactionType) => string[];
}

const TransactionsContext = createContext<TransactionsContextValue | undefined>(undefined);

export function useTransactions() {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionsProvider');
  return ctx;
}

export const TransactionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => seedTransactionsIfEmpty());
  const [filters, setFilters] = useState<Filters>({});

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const filteredTransactions = useMemo(() => applyFilters(transactions, filters), [transactions, filters]);

  function categoriesByType(type: TransactionType): string[] {
    const defaults = type === 'income' ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES;
    const existing = Array.from(new Set(transactions.filter(t => t.type === type).map(t => t.category)));
    return Array.from(new Set([...defaults, ...existing]));
  }

  function addTransaction(input: Omit<Transaction, 'id'>) {
    const sanitized: Omit<Transaction, 'id'> = {
      ...input,
      amount: Math.abs(Number(input.amount || 0)),
      date: dayjs(input.date).isValid() ? dayjs(input.date).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      category: input.category?.trim() || 'Other',
      note: input.note?.trim() || undefined,
    };
    setTransactions(prev => [{ id: nanoid(), ...sanitized }, ...prev].sort(sortByDateDesc));
  }

  function deleteTransaction(id: string) {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }

  function clearAllData() {
    clearTransactions();
    setTransactions([]);
  }

  function importFromJSON(json: string) {
    try {
      const data = JSON.parse(json) as Transaction[];
      if (!Array.isArray(data)) return { ok: false, error: 'Invalid JSON: expected array' };
      const valid = data.filter(isValidTransaction);
      if (valid.length === 0) return { ok: false, error: 'No valid transactions found' };
      // Ensure sorted and unique ids
      const normalized = valid.map(t => ({ ...t, amount: Math.abs(Number(t.amount)), date: dayjs(t.date).format('YYYY-MM-DD') }))
        .filter((t, idx, arr) => arr.findIndex(x => x.id === t.id) === idx)
        .sort(sortByDateDesc);
      setTransactions(normalized);
      return { ok: true };
    } catch (e: any) {
      return { ok: false, error: e?.message || 'Invalid JSON' };
    }
  }

  function exportToJSON() {
    return JSON.stringify(transactions, null, 2);
  }

  const totals: Totals = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = filteredTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

  const value: TransactionsContextValue = {
    transactions,
    filteredTransactions,
    filters,
    setFilters,
    addTransaction,
    deleteTransaction,
    clearAllData,
    importFromJSON,
    exportToJSON,
    totals,
    categoriesByType,
  };

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
};

function sortByDateDesc(a: Transaction, b: Transaction): number {
  return dayjs(b.date).valueOf() - dayjs(a.date).valueOf();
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

function applyFilters(transactions: Transaction[], filters: Filters): Transaction[] {
  return transactions.filter(t => {
    if (filters.types && filters.types.length > 0 && !filters.types.includes(t.type)) return false;

    if (filters.categories && filters.categories.length > 0 && !filters.categories.includes(t.category)) return false;

    if (filters.dateFrom && dayjs(t.date).isBefore(dayjs(filters.dateFrom), 'day')) return false;

    if (filters.dateTo && dayjs(t.date).isAfter(dayjs(filters.dateTo), 'day')) return false;

    if (filters.text) {
      const needle = filters.text.toLowerCase();
      const hay = `${t.category} ${t.note || ''}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }

    return true;
  }).sort(sortByDateDesc);
}

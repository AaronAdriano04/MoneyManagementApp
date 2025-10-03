import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { useTransactions } from '../context/TransactionsContext';
import type { TransactionType } from '../types';

export const TransactionForm: React.FC = () => {
  const { addTransaction, categoriesByType } = useTransactions();
  const [type, setType] = useState<TransactionType>('expense');
  const [date, setDate] = useState<string>(dayjs().format('YYYY-MM-DD'));
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [note, setNote] = useState<string>('');

  const categorySuggestions = useMemo(() => categoriesByType(type), [type, categoriesByType]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || isNaN(amt)) return;
    addTransaction({ date, type, amount: Math.abs(amt), category: category || 'Other', note });
    setAmount('');
    setNote('');
  }

  return (
    <form onSubmit={onSubmit} className="card" style={{ display: 'grid', gap: 8 }}>
      <h3 style={{ margin: 0 }}>Add Transaction</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <label>
          <span>Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>
          <span>Type</span>
          <select value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <label>
          <span>Amount</span>
          <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
        </label>
        <label>
          <span>Category</span>
          <input list="category-list" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g., Groceries" />
          <datalist id="category-list">
            {categorySuggestions.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
      </div>
      <label>
        <span>Note</span>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="optional" />
      </label>
      <div>
        <button type="submit">Add</button>
      </div>
    </form>
  );
};

import React from 'react';
import { useTransactions } from '../context/TransactionsContext';

export const FiltersBar: React.FC = () => {
  const { filters, setFilters, categoriesByType } = useTransactions();

  const expenseCategories = categoriesByType('expense');
  const incomeCategories = categoriesByType('income');
  const allCategories = Array.from(new Set([...expenseCategories, ...incomeCategories]));

  return (
    <div className="card" style={{ display: 'grid', gap: 8 }}>
      <h3 style={{ margin: 0 }}>Filters</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        <label>
          <span>From</span>
          <input type="date" value={filters.dateFrom || ''} onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value || undefined })} />
        </label>
        <label>
          <span>To</span>
          <input type="date" value={filters.dateTo || ''} onChange={(e) => setFilters({ ...filters, dateTo: e.target.value || undefined })} />
        </label>
        <label>
          <span>Type</span>
          <select
            value={(filters.types && filters.types[0]) || 'all'}
            onChange={(e) => {
              const val = e.target.value;
              setFilters({ ...filters, types: val === 'all' ? undefined : [val as 'income' | 'expense'] });
            }}
          >
            <option value="all">All</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <label>
          <span>Category</span>
          <select
            value={(filters.categories && filters.categories[0]) || 'all'}
            onChange={(e) => {
              const val = e.target.value;
              setFilters({ ...filters, categories: val === 'all' ? undefined : [val] });
            }}
          >
            <option value="all">All</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: 8 }}>
        <label>
          <span>Search</span>
          <input
            placeholder="Search note or category"
            value={filters.text || ''}
            onChange={(e) => setFilters({ ...filters, text: e.target.value || undefined })}
          />
        </label>
        <div style={{ alignSelf: 'end' }}>
          <button onClick={() => setFilters({})}>Clear Filters</button>
        </div>
      </div>
    </div>
  );
};

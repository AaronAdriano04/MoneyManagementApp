import React from 'react';
import dayjs from 'dayjs';
import { useTransactions } from '../context/TransactionsContext';

export const TransactionsTable: React.FC = () => {
  const { filteredTransactions, deleteTransaction } = useTransactions();

  return (
    <div className="card">
      <h3 style={{ margin: 0 }}>Transactions ({filteredTransactions.length})</h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={th}>Date</th>
              <th style={th}>Type</th>
              <th style={th}>Category</th>
              <th style={th}>Amount</th>
              <th style={th}>Note</th>
              <th style={th}></th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((t) => (
              <tr key={t.id}>
                <td style={td}>{dayjs(t.date).format('YYYY-MM-DD')}</td>
                <td style={td}><span style={{
                  padding: '2px 8px',
                  borderRadius: 12,
                  background: t.type === 'income' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                  color: t.type === 'income' ? '#10b981' : '#ef4444',
                  fontWeight: 600,
                }}>{t.type}</span></td>
                <td style={td}>{t.category}</td>
                <td style={{...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{t.type === 'income' ? '+' : '-'}{t.amount.toFixed(2)}</td>
                <td style={td}>{t.note || ''}</td>
                <td style={{...td, textAlign: 'right'}}>
                  <button onClick={() => deleteTransaction(t.id)} title="Delete">✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const th: React.CSSProperties = { textAlign: 'left', padding: '8px 6px', borderBottom: '1px solid #333' };
const td: React.CSSProperties = { padding: '8px 6px', borderBottom: '1px solid #222' };

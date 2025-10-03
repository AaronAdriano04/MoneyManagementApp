import React, { useRef } from 'react';
import { useTransactions } from '../context/TransactionsContext';

export const ImportExport: React.FC = () => {
  const { exportToJSON, importFromJSON, clearAllData } = useTransactions();
  const fileRef = useRef<HTMLInputElement | null>(null);

  function onExport() {
    const json = exportToJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importFromJSON(text);
    if (!res.ok) alert(res.error);
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <div className="card" style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button onClick={onExport}>Export JSON</button>
        <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <span>Import JSON</span>
          <input ref={fileRef} type="file" accept="application/json" onChange={onImport} />
        </label>
      </div>
      <div>
        <button onClick={clearAllData} title="Clear all data">Clear All</button>
      </div>
    </div>
  );
};

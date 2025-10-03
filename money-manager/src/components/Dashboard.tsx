import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import { useTransactions } from '../context/TransactionsContext';

export const Dashboard: React.FC = () => {
  const { filteredTransactions, totals } = useTransactions();

  const { pieOption, barOption, lineOption } = useMemo(() => buildOptions(filteredTransactions), [filteredTransactions]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        <Stat label="Income" value={totals.income} color="#10b981" />
        <Stat label="Expense" value={totals.expense} color="#ef4444" />
        <Stat label="Balance" value={totals.balance} color={totals.balance >= 0 ? '#10b981' : '#ef4444'} />
      </div>
      <div className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <h3 style={{ marginTop: 0 }}>Expenses by Category</h3>
          <ReactECharts option={pieOption} style={{ height: 320 }} notMerge={true} lazyUpdate={true} /></div>
        <div>
          <h3 style={{ marginTop: 0 }}>Income vs Expense by Month</h3>
          <ReactECharts option={barOption} style={{ height: 320 }} notMerge={true} lazyUpdate={true} /></div>
      </div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Cumulative Balance Over Time</h3>
        <ReactECharts option={lineOption} style={{ height: 360 }} notMerge={true} lazyUpdate={true} />
      </div>
    </div>
  );
};

const Stat: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <div style={{ padding: 12, borderRadius: 8, background: 'rgba(255,255,255,0.02)', border: '1px solid #2a2a2a' }}>
    <div style={{ color: '#999', fontSize: 12 }}>{label}</div>
    <div style={{ color, fontWeight: 700, fontSize: 28 }}>{value.toFixed(2)}</div>
  </div>
);

function buildOptions(transactions: ReturnType<typeof useTransactions>['filteredTransactions']) {
  const byMonth = new Map<string, { income: number; expense: number }>();
  const expenseByCategory = new Map<string, number>();

  const sorted = [...transactions].sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf());
  let running = 0;
  const lineX: string[] = [];
  const lineY: number[] = [];

  for (const t of sorted) {
    const ym = dayjs(t.date).format('YYYY-MM');
    const entry = byMonth.get(ym) || { income: 0, expense: 0 };
    if (t.type === 'income') entry.income += t.amount; else entry.expense += t.amount;
    byMonth.set(ym, entry);

    if (t.type === 'expense') {
      expenseByCategory.set(t.category, (expenseByCategory.get(t.category) || 0) + t.amount);
    }

    running += t.type === 'income' ? t.amount : -t.amount;
    lineX.push(dayjs(t.date).format('YYYY-MM-DD'));
    lineY.push(Number(running.toFixed(2)));
  }

  const months = Array.from(byMonth.keys()).sort();
  const incomeSeries = months.map(m => Number((byMonth.get(m)?.income || 0).toFixed(2)));
  const expenseSeries = months.map(m => Number((byMonth.get(m)?.expense || 0).toFixed(2)));

  const pieData = Array.from(expenseByCategory.entries()).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }));

  const pieOption = {
    tooltip: { trigger: 'item' },
    series: [
      {
        name: 'Expenses',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: { show: false, position: 'center' },
        emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
        labelLine: { show: false },
        data: pieData,
      },
    ],
  };

  const barOption = {
    tooltip: { trigger: 'axis' },
    legend: {},
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', data: months },
    yAxis: { type: 'value' },
    series: [
      { name: 'Income', type: 'bar', data: incomeSeries, itemStyle: { color: '#10b981' } },
      { name: 'Expense', type: 'bar', data: expenseSeries, itemStyle: { color: '#ef4444' } },
    ],
  };

  const lineOption = {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 10, bottom: 30 },
    xAxis: { type: 'category', data: lineX },
    yAxis: { type: 'value' },
    series: [
      { name: 'Balance', type: 'line', data: lineY, smooth: true, areaStyle: { opacity: 0.08 } },
    ],
  };

  return { pieOption, barOption, lineOption };
}

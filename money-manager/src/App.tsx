import './App.css'
import { TransactionsProvider } from './context/TransactionsContext'
import { TransactionForm } from './components/TransactionForm'
import { FiltersBar } from './components/FiltersBar'
import { TransactionsTable } from './components/TransactionsTable'
import { Dashboard } from './components/Dashboard'
import { ImportExport } from './components/ImportExport'

function App() {
  return (
    <TransactionsProvider>
      <div style={{ display: 'grid', gap: 16 }}>
        <h1 style={{ margin: 0 }}>Money Manager</h1>
        <ImportExport />
        <TransactionForm />
        <FiltersBar />
        <Dashboard />
        <TransactionsTable />
      </div>
    </TransactionsProvider>
  )
}

export default App

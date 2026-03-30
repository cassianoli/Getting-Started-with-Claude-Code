'use client';

import { useState, useCallback } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import ExpenseList from '@/components/ExpenseList';
import ExpenseForm from '@/components/ExpenseForm';
import FilterPanel from '@/components/FilterPanel';
import ExportModal from '@/components/ExportModal';
import Toast from '@/components/Toast';
import { Expense } from '@/types';
import { formatCurrency } from '@/utils/currency';
import { quickExportCSV } from '@/utils/exportUtils';

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function ExpensesPage() {
  const {
    expenses,
    filteredExpenses,
    filter,
    setFilter,
    addExpense,
    updateExpense,
    deleteExpense,
    isLoaded,
  } = useExpenses();

  const [showForm, setShowForm] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastState['type'] = 'success') => setToast({ message, type }),
    []
  );

  function handleAdd(data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) {
    addExpense(data);
    setShowForm(false);
    showToast('Expense added successfully!');
  }

  function handleUpdate(data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) {
    if (!editingExpense) return;
    updateExpense(editingExpense.id, data);
    setShowForm(false);
    setEditingExpense(null);
    showToast('Expense updated!');
  }

  function handleDelete(id: string) {
    deleteExpense(id);
    showToast('Expense deleted', 'info');
  }

  // V1-style quick CSV export — no modal, exports whatever is currently filtered
  function handleQuickCSV() {
    if (filteredExpenses.length === 0) {
      showToast('No expenses to export', 'error');
      return;
    }
    quickExportCSV(filteredExpenses);
    showToast(`CSV exported (${filteredExpenses.length} records)`);
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  const totalFiltered = filteredExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {filteredExpenses.length} of {expenses.length} records · {formatCurrency(totalFiltered)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Quick CSV — V1 one-click shortcut */}
            <button
              onClick={handleQuickCSV}
              title="Quick export filtered expenses as CSV"
              className="flex items-center gap-1.5 px-3 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              CSV
            </button>

            {/* Full export modal — V2 with templates */}
            <button
              onClick={() => setShowExport(true)}
              className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export Data
            </button>

            <button
              onClick={() => { setEditingExpense(null); setShowForm(true); }}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Expense
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-6">
          <FilterPanel filter={filter} onChange={setFilter} />
          <ExpenseList
            expenses={filteredExpenses}
            onEdit={e => { setEditingExpense(e); setShowForm(true); }}
            onDelete={handleDelete}
          />
        </div>
      </div>

      {showExport && (
        <ExportModal
          expenses={expenses}
          onClose={() => setShowExport(false)}
          onSuccess={msg => showToast(msg, 'success')}
          onError={msg => showToast(msg, 'error')}
        />
      )}

      {showForm && (
        <ExpenseForm
          onSubmit={editingExpense ? handleUpdate : handleAdd}
          onCancel={() => { setShowForm(false); setEditingExpense(null); }}
          editingExpense={editingExpense}
        />
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </>
  );
}

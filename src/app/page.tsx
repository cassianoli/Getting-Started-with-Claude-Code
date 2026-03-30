'use client';

import { useState, useCallback } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import SummaryCards from '@/components/SummaryCards';
import SpendingChart from '@/components/SpendingChart';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseList from '@/components/ExpenseList';
import Toast from '@/components/Toast';
import { Expense } from '@/types';
import { exportToCSV } from '@/utils/export';

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function DashboardPage() {
  const {
    expenses,
    filteredExpenses,
    filter,
    setFilter,
    addExpense,
    updateExpense,
    deleteExpense,
    totalSpending,
    monthlySpending,
    categorySummaries,
    topCategory,
    isLoaded,
  } = useExpenses();

  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, type: ToastState['type'] = 'success') => {
    setToast({ message, type });
  }, []);

  function handleAdd(data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) {
    addExpense(data);
    setShowForm(false);
    showToast('Expense added successfully!');
  }

  function handleEdit(expense: Expense) {
    setEditingExpense(expense);
    setShowForm(true);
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

  function handleExport() {
    if (expenses.length === 0) {
      showToast('No expenses to export', 'error');
      return;
    }
    exportToCSV(expenses);
    showToast('CSV exported successfully!');
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Loading your expenses...</p>
        </div>
      </div>
    );
  }

  const recentExpenses = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">Your financial overview at a glance</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export CSV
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

        {/* Summary Cards */}
        <SummaryCards
          totalSpending={totalSpending}
          monthlySpending={monthlySpending}
          expenseCount={expenses.length}
          topCategory={topCategory}
          categorySummaries={categorySummaries}
        />

        {/* Chart + Recent */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <SpendingChart categorySummaries={categorySummaries} />

          {/* Recent expenses */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">Recent Expenses</h3>
              <a href="/expenses" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
                View all →
              </a>
            </div>
            {recentExpenses.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-4xl mb-3">💳</p>
                <p className="text-slate-500 font-medium">No expenses yet</p>
                <p className="text-slate-400 text-sm mt-1">Click &quot;Add Expense&quot; to start tracking</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {recentExpenses.map(expense => (
                  <div key={expense.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                    <span className="text-xl">{expense.category === 'Food' ? '🍔' : expense.category === 'Transportation' ? '🚗' : expense.category === 'Entertainment' ? '🎬' : expense.category === 'Shopping' ? '🛍️' : expense.category === 'Bills' ? '📄' : '📦'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{expense.description}</p>
                      <p className="text-xs text-slate-400">{expense.date}</p>
                    </div>
                    <p className="font-semibold text-slate-900 text-sm shrink-0">
                      ${expense.amount.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showForm && (
        <ExpenseForm
          onSubmit={editingExpense ? handleUpdate : handleAdd}
          onCancel={() => { setShowForm(false); setEditingExpense(null); }}
          editingExpense={editingExpense}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}

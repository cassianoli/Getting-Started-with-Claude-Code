'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useExpenses } from '@/hooks/useExpenses';
import SummaryCards from '@/components/SummaryCards';
import SpendingChart from '@/components/SpendingChart';
import ExpenseForm from '@/components/ExpenseForm';
import Toast from '@/components/Toast';
import { Expense, CATEGORY_ICONS } from '@/types';

interface ToastState { message: string; type: 'success' | 'error' | 'info'; }

export default function DashboardPage() {
  const { expenses, addExpense, updateExpense, deleteExpense, totalSpending, monthlySpending, categorySummaries, topCategory, isLoaded } = useExpenses();
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const showToast = useCallback((message: string, type: ToastState['type'] = 'success') => setToast({ message, type }), []);

  if (!isLoaded) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  const recentExpenses = [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">Your financial overview at a glance</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/export" className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Export Hub
            </Link>
            <button onClick={() => { setEditingExpense(null); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Add Expense
            </button>
          </div>
        </div>

        <SummaryCards totalSpending={totalSpending} monthlySpending={monthlySpending} expenseCount={expenses.length} topCategory={topCategory} categorySummaries={categorySummaries} />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <SpendingChart categorySummaries={categorySummaries} />
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">Recent Expenses</h3>
              <a href="/expenses" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">View all →</a>
            </div>
            {recentExpenses.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-4xl mb-3">💳</p>
                <p className="text-slate-500 font-medium">No expenses yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {recentExpenses.map(e => (
                  <div key={e.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                    <span className="text-xl">{CATEGORY_ICONS[e.category]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{e.description}</p>
                      <p className="text-xs text-slate-400">{e.date}</p>
                    </div>
                    <p className="font-semibold text-slate-900 text-sm shrink-0">${e.amount.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Export Hub promo banner */}
        <Link href="/export" className="block bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-5 hover:opacity-95 transition-opacity">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-base">✨ Export Hub available</p>
              <p className="text-white/70 text-sm mt-0.5">Templates, cloud integrations, schedules and share links</p>
            </div>
            <svg className="w-6 h-6 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </div>
        </Link>
      </div>

      {showForm && (
        <ExpenseForm
          onSubmit={data => { editingExpense ? updateExpense(editingExpense.id, data) : addExpense(data); setShowForm(false); setEditingExpense(null); showToast(editingExpense ? 'Expense updated!' : 'Expense added!'); }}
          onCancel={() => { setShowForm(false); setEditingExpense(null); }}
          editingExpense={editingExpense}
        />
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}

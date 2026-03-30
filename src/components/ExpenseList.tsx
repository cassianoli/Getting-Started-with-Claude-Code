'use client';

import { useState } from 'react';
import { Expense, CATEGORY_COLORS, CATEGORY_ICONS } from '@/types';
import { formatCurrency, formatDate } from '@/utils/currency';

interface Props {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  totalCount: number;
}

export default function ExpenseList({ expenses, onEdit, onDelete, totalCount }: Props) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (confirmDelete !== id) {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
      return;
    }
    setDeletingId(id);
    await new Promise(r => setTimeout(r, 150));
    onDelete(id);
    setDeletingId(null);
    setConfirmDelete(null);
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-100 text-center">
        <p className="text-5xl mb-4">🔍</p>
        <p className="text-slate-700 font-semibold text-lg">No expenses found</p>
        <p className="text-slate-400 text-sm mt-1">
          {totalCount === 0 ? 'Add your first expense to get started' : 'Try adjusting your filters'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">
          Expenses
          <span className="ml-2 text-slate-400 text-sm font-normal">
            {expenses.length}{totalCount !== expenses.length ? ` of ${totalCount}` : ''} entries
          </span>
        </h3>
      </div>

      <div className="divide-y divide-slate-50">
        {expenses.map(expense => (
          <div
            key={expense.id}
            className={`flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors group ${
              deletingId === expense.id ? 'opacity-50' : ''
            }`}
          >
            {/* Icon */}
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
              style={{ backgroundColor: CATEGORY_COLORS[expense.category] + '20' }}
            >
              {CATEGORY_ICONS[expense.category]}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-900 truncate">{expense.description}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="text-xs font-medium px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: CATEGORY_COLORS[expense.category] + '20',
                    color: CATEGORY_COLORS[expense.category],
                  }}
                >
                  {expense.category}
                </span>
                <span className="text-slate-400 text-xs">{formatDate(expense.date)}</span>
              </div>
            </div>

            {/* Amount */}
            <div className="text-right shrink-0">
              <p className="font-bold text-slate-900 text-base">{formatCurrency(expense.amount)}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <button
                onClick={() => onEdit(expense)}
                title="Edit"
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={() => handleDelete(expense.id)}
                title={confirmDelete === expense.id ? 'Click again to confirm' : 'Delete'}
                className={`p-1.5 rounded-lg transition-colors ${
                  confirmDelete === expense.id
                    ? 'text-red-600 bg-red-50 hover:bg-red-100'
                    : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

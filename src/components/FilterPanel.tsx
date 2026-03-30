'use client';

import { ExpenseFilter, CATEGORIES, CATEGORY_ICONS } from '@/types';

interface Props {
  filter: ExpenseFilter;
  onChange: (filter: ExpenseFilter) => void;
}

export default function FilterPanel({ filter, onChange }: Props) {
  const hasActiveFilters =
    filter.category !== 'All' || filter.startDate || filter.endDate || filter.search;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800 text-sm">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={() => onChange({ category: 'All', startDate: '', endDate: '', search: '' })}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Search</label>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={filter.search}
              onChange={e => onChange({ ...filter, search: e.target.value })}
              placeholder="Search descriptions..."
              className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Category</label>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => onChange({ ...filter, category: 'All' })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter.category === 'All'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => onChange({ ...filter, category: cat })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter.category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {CATEGORY_ICONS[cat]} {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">From</label>
            <input
              type="date"
              value={filter.startDate}
              onChange={e => onChange({ ...filter, startDate: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wide">To</label>
            <input
              type="date"
              value={filter.endDate}
              onChange={e => onChange({ ...filter, endDate: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

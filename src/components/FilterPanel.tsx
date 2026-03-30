'use client';

import { ExpenseFilter, CATEGORIES, CATEGORY_ICONS } from '@/types';

interface Props {
  filter: ExpenseFilter;
  onChange: (filter: ExpenseFilter) => void;
  onReset: () => void;
}

export default function FilterPanel({ filter, onChange, onReset }: Props) {
  const hasActiveFilters = filter.category !== 'All' || filter.startDate || filter.endDate || filter.search;

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-800 text-sm">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search expenses..."
          value={filter.search}
          onChange={e => onChange({ ...filter, search: e.target.value })}
          className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
        />
      </div>

      {/* Category filter */}
      <div>
        <p className="text-xs text-slate-500 font-medium mb-2 uppercase tracking-wide">Category</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => onChange({ ...filter, category: 'All' })}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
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
              onClick={() => onChange({ ...filter, category: filter.category === cat ? 'All' : cat })}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ${
                filter.category === cat
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{CATEGORY_ICONS[cat]}</span>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-slate-500 font-medium mb-1 uppercase tracking-wide">From</label>
          <input
            type="date"
            value={filter.startDate}
            onChange={e => onChange({ ...filter, startDate: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 font-medium mb-1 uppercase tracking-wide">To</label>
          <input
            type="date"
            value={filter.endDate}
            onChange={e => onChange({ ...filter, endDate: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all"
          />
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  Expense,
  Category,
  ExportFormat,
  ExportTemplate,
  CATEGORIES,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  EXPORT_TEMPLATES,
} from '@/types';
import {
  filterExpensesForExport,
  getDateRangeForTemplate,
  exportCSV,
  exportJSON,
  exportPDF,
} from '@/utils/exportUtils';
import { formatCurrency } from '@/utils/currency';

interface ExportModalProps {
  expenses: Expense[];
  onClose: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

// ─── Format options ───────────────────────────────────────────────────────────

const FORMAT_OPTIONS: {
  id: ExportFormat;
  label: string;
  ext: string;
  description: string;
  accentColor: string;
  bgColor: string;
  borderColor: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'csv',
    label: 'CSV',
    ext: '.csv',
    description: 'Excel & spreadsheet compatible',
    accentColor: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-400',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M10 3v18M14 3v18M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
      </svg>
    ),
  },
  {
    id: 'json',
    label: 'JSON',
    ext: '.json',
    description: 'Developer & API friendly',
    accentColor: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-400',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
  {
    id: 'pdf',
    label: 'PDF',
    ext: '.pdf',
    description: 'Print-ready formatted report',
    accentColor: 'text-rose-700',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-400',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
];

// ─── Date presets ─────────────────────────────────────────────────────────────

const DATE_PRESETS = [
  {
    label: 'This month',
    getValue: () => {
      const now = new Date();
      const m = now.toISOString().slice(0, 7);
      return { start: `${m}-01`, end: now.toISOString().slice(0, 10) };
    },
  },
  {
    label: 'Last month',
    getValue: () => {
      const now = new Date();
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      return {
        start: first.toISOString().slice(0, 10),
        end: last.toISOString().slice(0, 10),
      };
    },
  },
  {
    label: 'Year to date',
    getValue: () => {
      const now = new Date();
      return { start: `${now.getFullYear()}-01-01`, end: now.toISOString().slice(0, 10) };
    },
  },
  { label: 'All time', getValue: () => ({ start: '', end: '' }) },
];

const PREVIEW_LIMIT = 8;

// ─── Component ────────────────────────────────────────────────────────────────

export default function ExportModal({ expenses, onClose, onSuccess, onError }: ExportModalProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [format, setFormat] = useState<ExportFormat>('csv');
  const [filename, setFilename] = useState(`expenses-${today}`);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([...CATEGORIES]);
  const [activePreset, setActivePreset] = useState('All time');
  const [appliedTemplate, setAppliedTemplate] = useState<ExportTemplate | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const filteredExpenses = useMemo(
    () => filterExpensesForExport(expenses, { startDate, endDate, categories: selectedCategories }),
    [expenses, startDate, endDate, selectedCategories]
  );

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((s, e) => s + e.amount, 0),
    [filteredExpenses]
  );

  // Apply a template preset — pre-fills all fields but leaves them editable
  const applyTemplate = useCallback(
    (template: ExportTemplate) => {
      setAppliedTemplate(template);
      setFormat(template.format);
      setFilename(`${template.id}-${today}`);

      const { startDate: s, endDate: e } = getDateRangeForTemplate(template.dateRange);
      setStartDate(s);
      setEndDate(e);

      const presetLabel = DATE_PRESETS.find(
        p => p.getValue().start === s && p.getValue().end === e
      )?.label ?? 'All time';
      setActivePreset(presetLabel);

      setSelectedCategories(
        template.categories === 'all' ? [...CATEGORIES] : [...template.categories]
      );
    },
    [today]
  );

  const toggleCategory = useCallback((cat: Category) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
    setAppliedTemplate(null);
  }, []);

  const toggleAllCategories = useCallback(() => {
    setSelectedCategories(prev =>
      prev.length === CATEGORIES.length ? [] : [...CATEGORIES]
    );
    setAppliedTemplate(null);
  }, []);

  function applyDatePreset(preset: (typeof DATE_PRESETS)[number]) {
    const { start, end } = preset.getValue();
    setStartDate(start);
    setEndDate(end);
    setActivePreset(preset.label);
    setAppliedTemplate(null);
  }

  async function handleExport() {
    if (filteredExpenses.length === 0) {
      onError('No expenses match your current filters');
      return;
    }
    setIsExporting(true);
    await new Promise(r => setTimeout(r, 500));
    try {
      const name = filename.trim() || `expenses-${today}`;
      const reportTitle = appliedTemplate?.name;
      if (format === 'csv') exportCSV(filteredExpenses, name);
      else if (format === 'json') exportJSON(filteredExpenses, name);
      else exportPDF(filteredExpenses, name, reportTitle);
      onSuccess(
        `${filteredExpenses.length} record${filteredExpenses.length !== 1 ? 's' : ''} exported as ${format.toUpperCase()}`
      );
      onClose();
    } catch {
      onError('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }

  const activeFormat = FORMAT_OPTIONS.find(f => f.id === format)!;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Export Data</h2>
              <p className="text-xs text-slate-500">{expenses.length} total records available</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body — two-column layout */}
        <div className="flex flex-1 overflow-hidden divide-x divide-slate-100">

          {/* Left panel */}
          <div className="w-72 shrink-0 flex flex-col overflow-y-auto p-6 gap-6">

            {/* ── Templates ── */}
            <section>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Quick Templates
              </p>
              <div className="flex flex-col gap-1.5">
                {EXPORT_TEMPLATES.map(tpl => {
                  const isActive = appliedTemplate?.id === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => applyTemplate(tpl)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all border ${
                        isActive
                          ? 'border-indigo-300 bg-indigo-50'
                          : 'border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xl shrink-0">{tpl.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium leading-tight ${isActive ? 'text-indigo-700' : 'text-slate-800'}`}>
                          {tpl.name}
                          {tpl.tag && (
                            <span className="ml-1.5 text-[10px] font-semibold bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full">
                              {tpl.tag}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{tpl.description}</p>
                      </div>
                      {isActive && (
                        <svg className="w-4 h-4 text-indigo-600 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
              {appliedTemplate && (
                <p className="text-xs text-indigo-600 mt-2 px-1">
                  Template applied — customize below if needed.
                </p>
              )}
            </section>

            <div className="border-t border-slate-100" />

            {/* ── Format ── */}
            <section>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Export Format
              </p>
              <div className="flex flex-col gap-2">
                {FORMAT_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => { setFormat(opt.id); setAppliedTemplate(null); }}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                      format === opt.id
                        ? `${opt.borderColor} ${opt.bgColor}`
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${
                        format === opt.id ? opt.bgColor : 'bg-slate-100'
                      }`}
                    >
                      <span className={format === opt.id ? opt.accentColor : 'text-slate-500'}>
                        {opt.icon}
                      </span>
                    </span>
                    <div>
                      <p className={`text-sm font-semibold ${format === opt.id ? opt.accentColor : 'text-slate-700'}`}>
                        {opt.label}
                        <span className="ml-1 text-xs font-normal opacity-60">{opt.ext}</span>
                      </p>
                      <p className="text-xs text-slate-400">{opt.description}</p>
                    </div>
                    {format === opt.id && (
                      <svg className={`w-4 h-4 ml-auto shrink-0 ${opt.accentColor}`} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </section>

            {/* ── Filename ── */}
            <section>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Filename
              </p>
              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500">
                <input
                  type="text"
                  value={filename}
                  onChange={e => setFilename(e.target.value)}
                  className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
                  placeholder={`expenses-${today}`}
                />
                <span className="pr-3 text-xs text-slate-400 font-mono">{activeFormat.ext}</span>
              </div>
            </section>

            {/* ── Date range ── */}
            <section>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Date Range
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {DATE_PRESETS.map(preset => (
                  <button
                    key={preset.label}
                    onClick={() => applyDatePreset(preset)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      activePreset === preset.label
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">From</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => { setStartDate(e.target.value); setActivePreset('custom'); setAppliedTemplate(null); }}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">To</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => { setEndDate(e.target.value); setActivePreset('custom'); setAppliedTemplate(null); }}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </section>

            {/* ── Categories ── */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Categories
                </p>
                <button
                  onClick={toggleAllCategories}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {selectedCategories.length === CATEGORIES.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>
              <div className="space-y-1.5">
                {CATEGORIES.map(cat => {
                  const active = selectedCategories.includes(cat);
                  return (
                    <label
                      key={cat}
                      className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                        active ? 'bg-slate-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                          active ? 'border-transparent' : 'border-slate-300'
                        }`}
                        style={active ? { background: CATEGORY_COLORS[cat] } : {}}
                      >
                        {active && (
                          <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleCategory(cat)}
                        className="sr-only"
                      />
                      <span className="text-sm">{CATEGORY_ICONS[cat]}</span>
                      <span className="text-sm font-medium text-slate-700 flex-1">{cat}</span>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right panel: preview + summary */}
          <div className="flex-1 flex flex-col overflow-hidden">

            {/* Summary strip */}
            <div className="shrink-0 px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <p className="text-xs text-slate-500 font-medium">Records</p>
                  <p className="text-2xl font-bold text-slate-900 leading-tight">
                    {filteredExpenses.length}
                  </p>
                </div>
                <div className="w-px h-10 bg-slate-200" />
                <div>
                  <p className="text-xs text-slate-500 font-medium">Total Amount</p>
                  <p className="text-2xl font-bold text-indigo-600 leading-tight">
                    {formatCurrency(totalAmount)}
                  </p>
                </div>
                {appliedTemplate && (
                  <>
                    <div className="w-px h-10 bg-slate-200" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Template</p>
                      <p className="text-sm font-semibold text-slate-700 leading-tight">
                        {appliedTemplate.icon} {appliedTemplate.name}
                      </p>
                    </div>
                  </>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">
                  {filteredExpenses.length === 0
                    ? 'No records match'
                    : `Preview: ${Math.min(PREVIEW_LIMIT, filteredExpenses.length)} of ${filteredExpenses.length}`}
                </p>
              </div>
            </div>

            {/* Preview table */}
            <div className="flex-1 overflow-y-auto">
              {filteredExpenses.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-16 text-center px-8">
                  <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl mb-4">🔍</div>
                  <p className="font-semibold text-slate-700">No records match</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Try adjusting your date range or selecting more categories
                  </p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white z-10">
                    <tr className="border-b border-slate-100">
                      <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
                      <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredExpenses.slice(0, PREVIEW_LIMIT).map(e => (
                      <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-3 text-slate-600 font-mono text-xs whitespace-nowrap">{e.date}</td>
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
                            style={{
                              background: `${CATEGORY_COLORS[e.category]}18`,
                              color: CATEGORY_COLORS[e.category],
                            }}
                          >
                            {CATEGORY_ICONS[e.category]} {e.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700 max-w-[180px] truncate">{e.description}</td>
                        <td className="px-6 py-3 text-right font-semibold text-slate-900 font-mono tabular-nums">
                          {formatCurrency(e.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {filteredExpenses.length > PREVIEW_LIMIT && (
                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-center text-xs text-slate-400">
                  + {filteredExpenses.length - PREVIEW_LIMIT} more record
                  {filteredExpenses.length - PREVIEW_LIMIT !== 1 ? 's' : ''} will be included in the export
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="shrink-0 px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-between gap-4">
              <p className="text-xs text-slate-400">
                {filteredExpenses.length > 0
                  ? `Will export ${filteredExpenses.length} record${filteredExpenses.length !== 1 ? 's' : ''} as ${activeFormat.label}`
                  : 'Adjust filters to select records'}
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExport}
                  disabled={isExporting || filteredExpenses.length === 0}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all ${
                    filteredExpenses.length === 0
                      ? 'bg-slate-300 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 shadow-sm hover:shadow-md'
                  }`}
                >
                  {isExporting ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Exporting…
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Export {filteredExpenses.length > 0 ? `${filteredExpenses.length} records` : ''}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

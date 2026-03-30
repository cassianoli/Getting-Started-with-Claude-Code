'use client';

import { CategorySummary, CATEGORY_COLORS, CATEGORY_ICONS } from '@/types';
import { formatCurrency } from '@/utils/currency';

interface Props {
  categorySummaries: CategorySummary[];
}

export default function SpendingChart({ categorySummaries }: Props) {
  if (categorySummaries.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-slate-500 font-medium">No spending data yet</p>
          <p className="text-slate-400 text-sm mt-1">Add expenses to see your breakdown</p>
        </div>
      </div>
    );
  }

  const max = categorySummaries[0]?.total ?? 1;

  // Donut chart data
  const size = 160;
  const radius = 60;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;
  const segments = categorySummaries.map(s => {
    const dash = (s.percentage / 100) * circumference;
    const gap = circumference - dash;
    const segment = { ...s, dash, gap, offset };
    offset += dash;
    return segment;
  });

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <h3 className="font-semibold text-slate-800 mb-4">Spending by Category</h3>
      <div className="flex flex-col lg:flex-row gap-6 items-center">
        {/* Donut */}
        <div className="relative shrink-0">
          <svg width={size} height={size} className="-rotate-90">
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#f1f5f9" strokeWidth="20" />
            {segments.map((seg) => (
              <circle
                key={seg.category}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={CATEGORY_COLORS[seg.category]}
                strokeWidth="20"
                strokeDasharray={`${seg.dash} ${seg.gap}`}
                strokeDashoffset={-seg.offset}
                strokeLinecap="butt"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-xs text-slate-400 font-medium">Total</p>
            <p className="text-sm font-bold text-slate-800">
              {formatCurrency(categorySummaries.reduce((s, c) => s + c.total, 0))}
            </p>
          </div>
        </div>

        {/* Bars */}
        <div className="flex-1 w-full space-y-3">
          {categorySummaries.map(s => (
            <div key={s.category}>
              <div className="flex items-center justify-between mb-1">
                <span className="flex items-center gap-2 text-sm text-slate-700 font-medium">
                  <span>{CATEGORY_ICONS[s.category]}</span>
                  {s.category}
                  <span className="text-slate-400 text-xs font-normal">({s.count})</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{s.percentage.toFixed(1)}%</span>
                  <span className="text-sm font-semibold text-slate-800">{formatCurrency(s.total)}</span>
                </div>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(s.total / max) * 100}%`,
                    backgroundColor: CATEGORY_COLORS[s.category],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

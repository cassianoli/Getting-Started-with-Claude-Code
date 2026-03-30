import { CategorySummary, CATEGORY_COLORS, CATEGORY_ICONS } from '@/types';
import { formatCurrency } from '@/utils/currency';

interface Props {
  categorySummaries: CategorySummary[];
}

export default function SpendingChart({ categorySummaries }: Props) {
  const sorted = [...categorySummaries].sort((a, b) => b.total - a.total);
  const max = sorted[0]?.total ?? 1;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
      <h3 className="font-semibold text-slate-800 mb-5">Spending by Category</h3>
      {sorted.length === 0 ? (
        <div className="py-10 text-center text-slate-400 text-sm">No data yet</div>
      ) : (
        <div className="space-y-4">
          {sorted.map(({ category, total, percentage }) => (
            <div key={category}>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="font-medium text-slate-700">
                  {CATEGORY_ICONS[category]} {category}
                </span>
                <span className="text-slate-500">
                  {formatCurrency(total)}{' '}
                  <span className="text-slate-400 text-xs">({percentage.toFixed(0)}%)</span>
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(total / max) * 100}%`,
                    background: CATEGORY_COLORS[category],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

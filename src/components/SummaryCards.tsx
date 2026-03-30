'use client';

import { formatCurrency } from '@/utils/currency';
import { CATEGORY_COLORS, CATEGORY_ICONS, CategorySummary } from '@/types';

interface Props {
  totalSpending: number;
  monthlySpending: number;
  expenseCount: number;
  topCategory: string | null;
  categorySummaries: CategorySummary[];
}

export default function SummaryCards({ totalSpending, monthlySpending, expenseCount, topCategory, categorySummaries }: Props) {
  const cards = [
    {
      label: 'Total Spending',
      value: formatCurrency(totalSpending),
      subtitle: `${expenseCount} expenses`,
      icon: '💸',
      color: 'bg-indigo-500',
      light: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'This Month',
      value: formatCurrency(monthlySpending),
      subtitle: 'Current month',
      icon: '📅',
      color: 'bg-emerald-500',
      light: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Top Category',
      value: topCategory ? `${CATEGORY_ICONS[topCategory as keyof typeof CATEGORY_ICONS]} ${topCategory}` : '—',
      subtitle: topCategory
        ? formatCurrency(categorySummaries.find(c => c.category === topCategory)?.total ?? 0)
        : 'No data',
      icon: '🏆',
      color: 'bg-amber-500',
      light: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Avg. per Expense',
      value: expenseCount > 0 ? formatCurrency(totalSpending / expenseCount) : '—',
      subtitle: 'Overall average',
      icon: '📈',
      color: 'bg-rose-500',
      light: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(card => (
        <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-start gap-4">
          <div className={`w-11 h-11 ${card.color} rounded-xl flex items-center justify-center text-xl shrink-0`}>
            {card.icon}
          </div>
          <div className="min-w-0">
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">{card.label}</p>
            <p className="text-slate-900 font-bold text-xl leading-tight mt-0.5 truncate">{card.value}</p>
            <p className="text-slate-400 text-xs mt-0.5">{card.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

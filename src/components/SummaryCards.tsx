import { CategorySummary, Category, CATEGORY_ICONS } from '@/types';
import { formatCurrency } from '@/utils/currency';

interface Props {
  totalSpending: number;
  monthlySpending: number;
  expenseCount: number;
  topCategory: Category | null;
  categorySummaries: CategorySummary[];
}

export default function SummaryCards({
  totalSpending,
  monthlySpending,
  expenseCount,
  topCategory,
}: Props) {
  const avgPerExpense = expenseCount > 0 ? totalSpending / expenseCount : 0;

  const cards = [
    {
      label: 'Total Spending',
      value: formatCurrency(totalSpending),
      icon: '💳',
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      label: 'This Month',
      value: formatCurrency(monthlySpending),
      icon: '📅',
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      label: 'Top Category',
      value: topCategory ?? '—',
      icon: topCategory ? CATEGORY_ICONS[topCategory] : '❓',
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Avg per Expense',
      value: formatCurrency(avgPerExpense),
      icon: '📊',
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(card => (
        <div
          key={card.label}
          className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5"
        >
          <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${card.bg} text-xl mb-3`}>
            {card.icon}
          </div>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{card.label}</p>
          <p className={`text-xl font-bold mt-1 ${card.color}`}>{card.value}</p>
        </div>
      ))}
    </div>
  );
}

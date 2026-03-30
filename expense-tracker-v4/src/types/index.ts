export type Category = 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export type TemplateDateRange = 'current_month' | 'last_month' | 'ytd' | 'all';

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseFilter {
  category: Category | 'All';
  startDate: string;
  endDate: string;
  search: string;
}

export interface CategorySummary {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  startDate: string;
  endDate: string;
  categories: Category[];
}

export interface ExportTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  format: ExportFormat;
  dateRange: TemplateDateRange;
  categories: Category[] | 'all';
  tag?: string;
}

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#f97316',
  Transportation: '#3b82f6',
  Entertainment: '#a855f7',
  Shopping: '#ec4899',
  Bills: '#ef4444',
  Other: '#6b7280',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: '🍔',
  Transportation: '🚗',
  Entertainment: '🎬',
  Shopping: '🛍️',
  Bills: '📄',
  Other: '📦',
};

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    icon: '🧾',
    description: 'Year-to-date summary for tax filing',
    format: 'pdf',
    dateRange: 'ytd',
    categories: 'all',
    tag: 'Popular',
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    icon: '📊',
    description: "This month's spending breakdown",
    format: 'pdf',
    dateRange: 'current_month',
    categories: 'all',
  },
  {
    id: 'business-expenses',
    name: 'Business Expenses',
    icon: '💼',
    description: 'Work-related expenses this month',
    format: 'csv',
    dateRange: 'current_month',
    categories: ['Transportation', 'Bills', 'Other'],
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    icon: '🗂️',
    description: 'Full breakdown by category (all time)',
    format: 'json',
    dateRange: 'all',
    categories: 'all',
  },
  {
    id: 'raw-data',
    name: 'Raw Data Export',
    icon: '⚙️',
    description: 'All records, all time, no filters',
    format: 'json',
    dateRange: 'all',
    categories: 'all',
  },
];

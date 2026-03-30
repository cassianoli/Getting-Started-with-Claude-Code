export type Category = 'Food' | 'Transportation' | 'Entertainment' | 'Shopping' | 'Bills' | 'Other';
export type ExportFormat = 'csv' | 'json' | 'pdf';
export type ScheduleFrequency = 'daily' | 'weekly' | 'monthly';
export type IntegrationId = 'google-sheets' | 'dropbox' | 'onedrive' | 'notion' | 'zapier' | 'slack';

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

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  format: ExportFormat;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  dateRange: 'current_month' | 'last_month' | 'ytd' | 'all';
  categories: Category[] | 'all';
  popular?: boolean;
  tag?: string;
}

export interface Integration {
  id: IntegrationId;
  name: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  connected: boolean;
  lastSync?: string;
  syncedRecords?: number;
  sheetUrl?: string;
}

export interface ExportSchedule {
  id: string;
  templateId: string;
  templateName: string;
  templateIcon: string;
  frequency: ScheduleFrequency;
  format: ExportFormat;
  destination: string;
  nextRun: string;
  active: boolean;
  createdAt: string;
  runCount: number;
}

export interface ExportHistoryItem {
  id: string;
  templateId: string;
  templateName: string;
  templateIcon: string;
  format: ExportFormat;
  recordCount: number;
  totalAmount: number;
  destination: string;
  status: 'completed' | 'failed' | 'processing';
  timestamp: string;
  filename: string;
  size: string;
}

export interface ShareLink {
  id: string;
  url: string;
  label: string;
  createdAt: string;
  expiresAt: string | null;
  views: number;
}

export const CATEGORIES: Category[] = [
  'Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other',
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
    description: 'Annual summary formatted for tax filing with category totals',
    icon: '🧾',
    format: 'pdf',
    color: '#4f46e5',
    gradientFrom: '#4f46e5',
    gradientTo: '#7c3aed',
    dateRange: 'ytd',
    categories: 'all',
    popular: true,
    tag: 'Popular',
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'This month\'s spending breakdown with trends and insights',
    icon: '📊',
    format: 'pdf',
    color: '#0ea5e9',
    gradientFrom: '#0ea5e9',
    gradientTo: '#2563eb',
    dateRange: 'current_month',
    categories: 'all',
    tag: 'New',
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Deep dive into spending by category with percentages',
    icon: '🗂️',
    format: 'json',
    color: '#10b981',
    gradientFrom: '#10b981',
    gradientTo: '#059669',
    dateRange: 'all',
    categories: 'all',
  },
  {
    id: 'business-expenses',
    name: 'Business Expenses',
    description: 'Work-related expenses ready for reimbursement',
    icon: '💼',
    format: 'csv',
    color: '#f59e0b',
    gradientFrom: '#f59e0b',
    gradientTo: '#d97706',
    dateRange: 'current_month',
    categories: ['Transportation', 'Bills', 'Other'],
  },
  {
    id: 'annual-budget',
    name: 'Annual Budget',
    description: 'Full year data for budget planning and forecasting',
    icon: '📅',
    format: 'csv',
    color: '#ec4899',
    gradientFrom: '#ec4899',
    gradientTo: '#be185d',
    dateRange: 'ytd',
    categories: 'all',
  },
  {
    id: 'raw-data',
    name: 'Raw Data Export',
    description: 'Complete dataset in JSON for custom analysis or migration',
    icon: '⚙️',
    format: 'json',
    color: '#6b7280',
    gradientFrom: '#475569',
    gradientTo: '#1e293b',
    dateRange: 'all',
    categories: 'all',
  },
];

export const DEFAULT_INTEGRATIONS: Integration[] = [
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    description: 'Auto-sync expenses to a live spreadsheet',
    icon: '📊',
    color: '#16a34a',
    bgColor: '#f0fdf4',
    connected: false,
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    description: 'Back up exports automatically to your Dropbox',
    icon: '📦',
    color: '#2563eb',
    bgColor: '#eff6ff',
    connected: false,
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    description: 'Sync with Microsoft OneDrive and Office 365',
    icon: '☁️',
    color: '#0284c7',
    bgColor: '#f0f9ff',
    connected: false,
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Push expenses directly into a Notion database',
    icon: '◻️',
    color: '#1e293b',
    bgColor: '#f8fafc',
    connected: false,
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect to 5,000+ apps via Zapier webhooks',
    icon: '⚡',
    color: '#ea580c',
    bgColor: '#fff7ed',
    connected: false,
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Get export summaries posted to your Slack channel',
    icon: '💬',
    color: '#7c3aed',
    bgColor: '#faf5ff',
    connected: false,
  },
];

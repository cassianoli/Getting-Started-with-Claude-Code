import {
  Integration,
  ExportSchedule,
  ExportHistoryItem,
  ShareLink,
  DEFAULT_INTEGRATIONS,
} from '@/types';

const KEYS = {
  integrations: 'et-v3-integrations',
  history: 'et-v3-history',
  schedules: 'et-v3-schedules',
  shareLinks: 'et-v3-share-links',
};

function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Integrations
export function loadIntegrations(): Integration[] {
  return load<Integration[]>(KEYS.integrations, DEFAULT_INTEGRATIONS);
}

export function saveIntegrations(integrations: Integration[]): void {
  save(KEYS.integrations, integrations);
}

// History
export function loadHistory(): ExportHistoryItem[] {
  return load<ExportHistoryItem[]>(KEYS.history, getSampleHistory());
}

export function saveHistory(history: ExportHistoryItem[]): void {
  save(KEYS.history, history);
}

// Schedules
export function loadSchedules(): ExportSchedule[] {
  return load<ExportSchedule[]>(KEYS.schedules, []);
}

export function saveSchedules(schedules: ExportSchedule[]): void {
  save(KEYS.schedules, schedules);
}

// Share links
export function loadShareLinks(): ShareLink[] {
  return load<ShareLink[]>(KEYS.shareLinks, []);
}

export function saveShareLinks(links: ShareLink[]): void {
  save(KEYS.shareLinks, links);
}

function getSampleHistory(): ExportHistoryItem[] {
  const now = new Date();
  const ago = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();

  return [
    {
      id: 'h-1',
      templateId: 'tax-report',
      templateName: 'Tax Report',
      templateIcon: '🧾',
      format: 'pdf',
      recordCount: 47,
      totalAmount: 3842.50,
      destination: 'Download',
      status: 'completed',
      timestamp: ago(2),
      filename: 'tax-report-2025',
      size: '3.7 KB',
    },
    {
      id: 'h-2',
      templateId: 'monthly-summary',
      templateName: 'Monthly Summary',
      templateIcon: '📊',
      format: 'pdf',
      recordCount: 12,
      totalAmount: 892.30,
      destination: 'Google Sheets',
      status: 'completed',
      timestamp: ago(26),
      filename: 'monthly-summary-march',
      size: '1.2 KB',
    },
    {
      id: 'h-3',
      templateId: 'raw-data',
      templateName: 'Raw Data Export',
      templateIcon: '⚙️',
      format: 'json',
      recordCount: 89,
      totalAmount: 7210.00,
      destination: 'Dropbox',
      status: 'completed',
      timestamp: ago(72),
      filename: 'raw-data-full',
      size: '15.8 KB',
    },
    {
      id: 'h-4',
      templateId: 'category-analysis',
      templateName: 'Category Analysis',
      templateIcon: '🗂️',
      format: 'json',
      recordCount: 34,
      totalAmount: 2100.00,
      destination: 'Download',
      status: 'completed',
      timestamp: ago(120),
      filename: 'category-analysis-q1',
      size: '6.1 KB',
    },
  ];
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function generateShareUrl(): string {
  const hash = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `https://expensetracker.app/report/${hash}`;
}

export function timeAgo(isoString: string): string {
  const diff = (Date.now() - new Date(isoString).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function nextRunLabel(freq: string): string {
  const now = new Date();
  if (freq === 'daily') {
    const next = new Date(now);
    next.setDate(next.getDate() + 1);
    next.setHours(9, 0, 0, 0);
    return `Tomorrow at 9:00 AM`;
  }
  if (freq === 'weekly') {
    const next = new Date(now);
    next.setDate(next.getDate() + (7 - next.getDay() + 1) % 7 || 7);
    return `Next ${next.toLocaleDateString('en-US', { weekday: 'long' })}`;
  }
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return `${next.toLocaleDateString('en-US', { month: 'long' })} 1st`;
}

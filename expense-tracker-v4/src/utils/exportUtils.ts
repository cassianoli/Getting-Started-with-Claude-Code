import { Expense, ExportTemplate, CATEGORIES, CATEGORY_COLORS } from '@/types';
import { formatCurrency } from './currency';

// ─── Filtering ────────────────────────────────────────────────────────────────

export function filterExpensesForExport(
  expenses: Expense[],
  options: { startDate: string; endDate: string; categories: import('@/types').Category[] }
): Expense[] {
  return expenses
    .filter(e => {
      const matchesCategory =
        options.categories.length === 0 || options.categories.includes(e.category);
      const matchesStart = !options.startDate || e.date >= options.startDate;
      const matchesEnd = !options.endDate || e.date <= options.endDate;
      return matchesCategory && matchesStart && matchesEnd;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function getDateRangeForTemplate(
  dateRange: ExportTemplate['dateRange']
): { startDate: string; endDate: string } {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const thisMonth = now.toISOString().slice(0, 7);

  switch (dateRange) {
    case 'current_month':
      return { startDate: `${thisMonth}-01`, endDate: today };
    case 'last_month': {
      const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const last = new Date(now.getFullYear(), now.getMonth(), 0);
      return {
        startDate: first.toISOString().slice(0, 10),
        endDate: last.toISOString().slice(0, 10),
      };
    }
    case 'ytd':
      return { startDate: `${now.getFullYear()}-01-01`, endDate: today };
    case 'all':
    default:
      return { startDate: '', endDate: '' };
  }
}

// ─── CSV ──────────────────────────────────────────────────────────────────────

export function exportCSV(expenses: Expense[], filename: string): void {
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map(e => [
    e.date,
    e.category,
    formatCurrency(e.amount),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const content = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  downloadBlob(content, `${filename}.csv`, 'text/csv;charset=utf-8;');
}

// Quick CSV export used by the one-button shortcut on the expenses page
export function quickExportCSV(expenses: Expense[]): void {
  const filename = `expenses-${new Date().toISOString().slice(0, 10)}`;
  exportCSV(expenses, filename);
}

// ─── JSON ─────────────────────────────────────────────────────────────────────

export function exportJSON(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const byCategory = CATEGORIES.reduce<Record<string, { count: number; total: number }>>(
    (acc, cat) => {
      const catExpenses = expenses.filter(e => e.category === cat);
      if (catExpenses.length) {
        acc[cat] = {
          count: catExpenses.length,
          total: catExpenses.reduce((s, e) => s + e.amount, 0),
        };
      }
      return acc;
    },
    {}
  );

  const payload = {
    exported_at: new Date().toISOString(),
    summary: {
      total_records: expenses.length,
      total_amount: total,
      by_category: byCategory,
    },
    expenses: expenses.map(({ id, date, category, description, amount }) => ({
      id,
      date,
      category,
      description,
      amount,
    })),
  };

  downloadBlob(JSON.stringify(payload, null, 2), `${filename}.json`, 'application/json');
}

// ─── PDF ──────────────────────────────────────────────────────────────────────

export function exportPDF(expenses: Expense[], filename: string, reportTitle?: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const title = reportTitle ?? 'Expense Report';
  const generatedOn = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Category summary
  const byCategory = CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    const t = expenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
    if (t > 0) acc[cat] = t;
    return acc;
  }, {});

  const categoryRows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([cat, amt]) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;">
          <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS]};margin-right:8px;vertical-align:middle;"></span>${cat}
        </td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:600;">${formatCurrency(amt)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;text-align:right;color:#94a3b8;">${((amt / total) * 100).toFixed(1)}%</td>
      </tr>`
    )
    .join('');

  const expenseRows = expenses
    .map(
      e => `
      <tr>
        <td style="padding:9px 12px;border-bottom:1px solid #f8fafc;font-family:monospace;font-size:12px;color:#64748b;">${e.date}</td>
        <td style="padding:9px 12px;border-bottom:1px solid #f8fafc;">
          <span style="background:${CATEGORY_COLORS[e.category]}18;color:${CATEGORY_COLORS[e.category]};padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;">${e.category}</span>
        </td>
        <td style="padding:9px 12px;border-bottom:1px solid #f8fafc;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${e.description}</td>
        <td style="padding:9px 12px;border-bottom:1px solid #f8fafc;text-align:right;font-weight:600;font-variant-numeric:tabular-nums;">${formatCurrency(e.amount)}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title} — ${filename}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; color:#1e293b; background:#fff; }
    .page { padding:48px; max-width:960px; margin:0 auto; }
    .header { background:linear-gradient(135deg,#4f46e5,#7c3aed); color:white; padding:32px 48px; border-radius:16px; margin-bottom:32px; display:flex; justify-content:space-between; align-items:center; }
    .header h1 { font-size:24px; font-weight:700; letter-spacing:-0.5px; }
    .header p { font-size:13px; opacity:.8; margin-top:4px; }
    .header .total { text-align:right; }
    .header .total-label { font-size:11px; text-transform:uppercase; letter-spacing:.08em; opacity:.7; }
    .header .total-value { font-size:32px; font-weight:800; letter-spacing:-1px; }
    .section { margin-bottom:28px; }
    .section-title { font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:.06em; color:#94a3b8; margin-bottom:12px; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    thead th { background:#f8fafc; padding:10px 12px; text-align:left; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.05em; color:#94a3b8; }
    thead th:last-child { text-align:right; }
    .footer { margin-top:32px; padding-top:20px; border-top:2px solid #e2e8f0; display:flex; justify-content:space-between; font-size:12px; color:#94a3b8; }
    .footer strong { color:#4f46e5; font-size:16px; }
    @media print { .page { padding:20px; } @page { margin:1cm; } }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div>
        <h1>${title}</h1>
        <p>Generated on ${generatedOn} · Expense Tracker</p>
      </div>
      <div class="total">
        <div class="total-label">Total</div>
        <div class="total-value">${formatCurrency(total)}</div>
      </div>
    </div>
    <div class="section">
      <div class="section-title">By Category</div>
      <table>
        <thead><tr><th>Category</th><th style="text-align:right">Amount</th><th style="text-align:right">Share</th></tr></thead>
        <tbody>${categoryRows}</tbody>
      </table>
    </div>
    <div class="section">
      <div class="section-title">All Transactions (${expenses.length})</div>
      <table>
        <thead><tr><th>Date</th><th>Category</th><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>${expenseRows}</tbody>
      </table>
    </div>
    <div class="footer">
      <span>Exported from Expense Tracker · ${filename}</span>
      <span>Grand Total: <strong>${formatCurrency(total)}</strong></span>
    </div>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

// ─── Shared helper ────────────────────────────────────────────────────────────

function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

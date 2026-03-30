import { Expense, ExportOptions } from '@/types';
import { formatCurrency } from './currency';

export function filterExpensesForExport(
  expenses: Expense[],
  options: Pick<ExportOptions, 'startDate' | 'endDate' | 'categories'>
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

export function exportJSON(expenses: Expense[], filename: string): void {
  const payload = {
    exported_at: new Date().toISOString(),
    total_records: expenses.length,
    total_amount: expenses.reduce((s, e) => s + e.amount, 0),
    expenses: expenses.map(({ id, date, category, description, amount }) => ({
      id,
      date,
      category,
      description,
      amount,
    })),
  };
  downloadBlob(
    JSON.stringify(payload, null, 2),
    `${filename}.json`,
    'application/json'
  );
}

export function exportPDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const generatedOn = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const rows = expenses
    .map(
      e => `
      <tr>
        <td>${e.date}</td>
        <td><span class="badge" style="background:${categoryColor(e.category)}20;color:${categoryColor(e.category)}">${e.category}</span></td>
        <td>${e.description}</td>
        <td class="amount">${formatCurrency(e.amount)}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${filename}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; background: #fff; }
    .page { padding: 48px; max-width: 900px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 36px; padding-bottom: 24px; border-bottom: 2px solid #e2e8f0; }
    .header-left h1 { font-size: 26px; font-weight: 700; color: #4f46e5; letter-spacing: -0.5px; }
    .header-left p { font-size: 13px; color: #64748b; margin-top: 4px; }
    .header-right { text-align: right; }
    .header-right .total-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; }
    .header-right .total-value { font-size: 28px; font-weight: 700; color: #1e293b; margin-top: 2px; }
    .header-right .record-count { font-size: 12px; color: #64748b; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead tr { background: #4f46e5; }
    thead th { padding: 12px 16px; text-align: left; font-weight: 600; color: white; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
    thead th.amount { text-align: right; }
    tbody tr { border-bottom: 1px solid #f1f5f9; }
    tbody tr:hover { background: #f8fafc; }
    tbody td { padding: 11px 16px; vertical-align: middle; }
    td.amount { text-align: right; font-weight: 600; color: #1e293b; font-variant-numeric: tabular-nums; }
    .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; }
    .footer { margin-top: 28px; padding-top: 20px; border-top: 2px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
    .footer-note { font-size: 12px; color: #94a3b8; }
    .footer-total { font-size: 15px; font-weight: 700; color: #4f46e5; }
    @media print {
      .page { padding: 20px; }
      @page { margin: 1cm; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="header-left">
        <h1>Expense Report</h1>
        <p>Generated on ${generatedOn}</p>
      </div>
      <div class="header-right">
        <div class="total-label">Total Amount</div>
        <div class="total-value">${formatCurrency(total)}</div>
        <div class="record-count">${expenses.length} record${expenses.length !== 1 ? 's' : ''}</div>
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Category</th>
          <th>Description</th>
          <th class="amount">Amount</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="footer">
      <span class="footer-note">Exported from Expense Tracker · ${filename}</span>
      <span class="footer-total">Grand Total: ${formatCurrency(total)}</span>
    </div>
  </div>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    Food: '#f97316',
    Transportation: '#3b82f6',
    Entertainment: '#a855f7',
    Shopping: '#ec4899',
    Bills: '#ef4444',
    Other: '#6b7280',
  };
  return colors[category] ?? '#6b7280';
}

function downloadBlob(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

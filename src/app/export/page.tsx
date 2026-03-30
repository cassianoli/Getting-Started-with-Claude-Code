'use client';

import { useState, useCallback } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import { useExportHub } from '@/hooks/useExportHub';
import QRCode from '@/components/QRCode';
import Toast from '@/components/Toast';
import {
  EXPORT_TEMPLATES,
  ExportTemplate,
  ExportSchedule,
  ShareLink,
  ScheduleFrequency,
  ExportFormat,
} from '@/types';
import {
  getExpensesForTemplate,
  exportCSV,
  exportJSON,
  exportPDF,
  getFileSize,
} from '@/utils/exportUtils';
import { formatCurrency } from '@/utils/currency';
import { timeAgo, generateId } from '@/utils/cloudStorage';

type Tab = 'templates' | 'integrations' | 'schedule' | 'history';

interface ToastState { message: string; type: 'success' | 'error' | 'info'; }

// ─── Email Modal ──────────────────────────────────────────────────────────────
function EmailModal({
  template,
  onClose,
  onSend,
}: {
  template: ExportTemplate;
  onClose: () => void;
  onSend: (recipients: string[], message: string) => void;
}) {
  const [recipientInput, setRecipientInput] = useState('');
  const [recipients, setRecipients] = useState<string[]>([]);
  const [message, setMessage] = useState(`Hi,\n\nPlease find attached the ${template.name} export from Expense Tracker.\n\nBest regards`);
  const [sending, setSending] = useState(false);

  function addRecipient() {
    const email = recipientInput.trim();
    if (email && email.includes('@') && !recipients.includes(email)) {
      setRecipients(prev => [...prev, email]);
      setRecipientInput('');
    }
  }

  async function handleSend() {
    if (recipients.length === 0) return;
    setSending(true);
    await new Promise(r => setTimeout(r, 1500));
    onSend(recipients, message);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center text-lg">📧</div>
          <div>
            <h3 className="font-semibold text-slate-900">Email Export</h3>
            <p className="text-xs text-slate-500">{template.name}</p>
          </div>
          <button onClick={onClose} className="ml-auto text-slate-400 hover:text-slate-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Recipients</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {recipients.map(r => (
                <span key={r} className="flex items-center gap-1 bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full">
                  {r}
                  <button onClick={() => setRecipients(p => p.filter(x => x !== r))} className="hover:text-indigo-900">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="email"
                value={recipientInput}
                onChange={e => setRecipientInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addRecipient())}
                placeholder="name@company.com"
                className="flex-1 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button onClick={addRecipient} className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700">Add</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={4}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>
          <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl text-xs text-slate-500">
            <span className="text-base">{template.icon}</span>
            <span>Attaching <strong>{template.name}</strong> as {template.format.toUpperCase()}</span>
          </div>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button
            onClick={handleSend}
            disabled={recipients.length === 0 || sending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            {sending ? (
              <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Sending…</>
            ) : (
              <>📧 Send to {recipients.length} recipient{recipients.length !== 1 ? 's' : ''}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Share Panel ─────────────────────────────────────────────────────────────
function SharePanel({
  onClose,
  onCreate,
  existingLinks,
  onDelete,
}: {
  onClose: () => void;
  onCreate: (label: string, expiry: number | null) => ShareLink;
  existingLinks: ShareLink[];
  onDelete: (id: string) => void;
}) {
  const [label, setLabel] = useState('Monthly Report');
  const [expiry, setExpiry] = useState<string>('7');
  const [generated, setGenerated] = useState<ShareLink | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCreate() {
    const days = expiry === 'never' ? null : parseInt(expiry);
    const link = onCreate(label, days);
    setGenerated(link);
  }

  function copyLink(url: string) {
    navigator.clipboard.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex">
      <div className="flex-1 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="w-96 bg-white shadow-2xl flex flex-col overflow-y-auto">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100 shrink-0">
          <div className="w-9 h-9 bg-violet-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Share Report</h3>
            <p className="text-xs text-slate-500">Generate a shareable link</p>
          </div>
          <button onClick={onClose} className="ml-auto text-slate-400 hover:text-slate-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-5 flex-1">
          {!generated ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Report Label</label>
                <input type="text" value={label} onChange={e => setLabel(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Link Expiry</label>
                <div className="grid grid-cols-2 gap-2">
                  {[['24h', '1'], ['7 days', '7'], ['30 days', '30'], ['Never', 'never']].map(([lbl, val]) => (
                    <button key={val} onClick={() => setExpiry(val)} className={`px-3 py-2 rounded-xl text-sm font-medium border-2 transition-colors ${expiry === val ? 'border-violet-400 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>{lbl}</button>
                  ))}
                </div>
              </div>
              <button onClick={handleCreate} className="w-full py-3 bg-violet-600 text-white rounded-xl text-sm font-semibold hover:bg-violet-700 transition-colors">
                Generate Shareable Link
              </button>
            </>
          ) : (
            <div className="space-y-5">
              <div className="p-4 bg-violet-50 rounded-2xl">
                <p className="text-xs font-semibold text-violet-700 uppercase tracking-wide mb-3">Your link is ready</p>
                <div className="flex items-center gap-2 bg-white border border-violet-200 rounded-xl px-3 py-2.5 mb-3">
                  <span className="text-xs text-slate-600 flex-1 truncate font-mono">{generated.url}</span>
                  <button onClick={() => copyLink(generated.url)} className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-lg transition-colors ${copied ? 'bg-emerald-100 text-emerald-700' : 'bg-violet-100 text-violet-700 hover:bg-violet-200'}`}>
                    {copied ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
                {expiry !== 'never' && (
                  <p className="text-xs text-violet-600">Expires in {expiry === '1' ? '24 hours' : `${expiry} days`}</p>
                )}
              </div>

              <div className="flex flex-col items-center gap-3 p-5 bg-slate-50 rounded-2xl">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">QR Code</p>
                <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
                  <QRCode value={generated.url} size={160} />
                </div>
                <p className="text-xs text-slate-400 text-center">Scan to open the report on any device</p>
              </div>

              <button onClick={() => setGenerated(null)} className="w-full py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50">
                Create Another Link
              </button>
            </div>
          )}

          {existingLinks.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Active Links ({existingLinks.length})</p>
              <div className="space-y-2">
                {existingLinks.map(link => (
                  <div key={link.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{link.label}</p>
                      <p className="text-xs text-slate-400">{timeAgo(link.createdAt)} · {link.views} view{link.views !== 1 ? 's' : ''}</p>
                    </div>
                    <button onClick={() => copyLink(link.url)} className="p-1.5 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </button>
                    <button onClick={() => onDelete(link.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Schedule Modal ───────────────────────────────────────────────────────────
function ScheduleModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (s: Omit<ExportSchedule, 'id' | 'createdAt' | 'runCount' | 'nextRun'>) => void;
}) {
  const [templateId, setTemplateId] = useState(EXPORT_TEMPLATES[0].id);
  const [frequency, setFrequency] = useState<ScheduleFrequency>('monthly');
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [destination, setDestination] = useState('Download');

  const selectedTemplate = EXPORT_TEMPLATES.find(t => t.id === templateId)!;

  function handleSave() {
    onSave({ templateId, templateName: selectedTemplate.name, templateIcon: selectedTemplate.icon, frequency, format, destination, active: true });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center text-lg">⏰</div>
          <div>
            <h3 className="font-semibold text-slate-900">Schedule Export</h3>
            <p className="text-xs text-slate-500">Set up a recurring automated export</p>
          </div>
          <button onClick={onClose} className="ml-auto text-slate-400 hover:text-slate-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Template</label>
            <div className="space-y-2">
              {EXPORT_TEMPLATES.slice(0, 4).map(t => (
                <label key={t.id} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border-2 transition-colors ${templateId === t.id ? 'border-amber-400 bg-amber-50' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input type="radio" name="template" value={t.id} checked={templateId === t.id} onChange={() => setTemplateId(t.id)} className="sr-only" />
                  <span className="text-xl">{t.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.format.toUpperCase()}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Frequency</label>
            <div className="grid grid-cols-3 gap-2">
              {(['daily', 'weekly', 'monthly'] as ScheduleFrequency[]).map(f => (
                <button key={f} onClick={() => setFrequency(f)} className={`py-2.5 rounded-xl text-sm font-medium border-2 capitalize transition-colors ${frequency === f ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>{f}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Format</label>
            <div className="grid grid-cols-3 gap-2">
              {(['csv', 'json', 'pdf'] as ExportFormat[]).map(f => (
                <button key={f} onClick={() => setFormat(f)} className={`py-2.5 rounded-xl text-sm font-medium border-2 uppercase transition-colors ${format === f ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>{f}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Destination</label>
            <select value={destination} onChange={e => setDestination(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
              <option>Download</option>
              <option>Email</option>
              <option>Google Sheets</option>
              <option>Dropbox</option>
              <option>OneDrive</option>
            </select>
          </div>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button onClick={handleSave} className="flex-1 px-4 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600">
            ⏰ Schedule Export
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Export Hub Page ─────────────────────────────────────────────────────
export default function ExportHubPage() {
  const { expenses, isLoaded: expLoaded } = useExpenses();
  const hub = useExportHub();

  const [activeTab, setActiveTab] = useState<Tab>('templates');
  const [showShare, setShowShare] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [emailTemplate, setEmailTemplate] = useState<ExportTemplate | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const showToast = useCallback((message: string, type: ToastState['type'] = 'success') => setToast({ message, type }), []);

  async function handleTemplateExport(template: ExportTemplate) {
    setExportingId(template.id);
    await new Promise(r => setTimeout(r, 800));
    const filtered = getExpensesForTemplate(expenses, template);
    const filename = `${template.id}-${new Date().toISOString().slice(0, 10)}`;
    try {
      if (template.format === 'csv') exportCSV(filtered, filename);
      else if (template.format === 'json') exportJSON(filtered, filename);
      else exportPDF(filtered, filename, template.name);

      hub.addHistoryItem({
        templateId: template.id,
        templateName: template.name,
        templateIcon: template.icon,
        format: template.format,
        recordCount: filtered.length,
        totalAmount: filtered.reduce((s, e) => s + e.amount, 0),
        destination: 'Download',
        status: 'completed',
        timestamp: new Date().toISOString(),
        filename,
        size: getFileSize(filtered, template.format),
      });
      showToast(`${template.name} exported — ${filtered.length} records`);
    } catch {
      showToast('Export failed', 'error');
    }
    setExportingId(null);
  }

  function handleEmailSent(template: ExportTemplate, recipients: string[]) {
    hub.addHistoryItem({
      templateId: template.id,
      templateName: template.name,
      templateIcon: template.icon,
      format: template.format,
      recordCount: getExpensesForTemplate(expenses, template).length,
      totalAmount: getExpensesForTemplate(expenses, template).reduce((s, e) => s + e.amount, 0),
      destination: `Email (${recipients.length})`,
      status: 'completed',
      timestamp: new Date().toISOString(),
      filename: `${template.id}-email`,
      size: '—',
    });
    setEmailTemplate(null);
    showToast(`Report emailed to ${recipients.length} recipient${recipients.length !== 1 ? 's' : ''}! (simulated)`);
  }

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'templates', label: 'Templates', icon: '📋' },
    { id: 'integrations', label: 'Integrations', icon: '🔌' },
    { id: 'schedule', label: 'Schedule', icon: '⏰' },
    { id: 'history', label: 'History', icon: '📜' },
  ];

  if (!expLoaded || !hub.isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-slate-900">Export Hub</h1>
              {hub.connectedCount > 0 && (
                <span className="flex items-center gap-1.5 text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-semibold">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  {hub.connectedCount} connected
                </span>
              )}
            </div>
            <p className="text-slate-500 text-sm">
              {hub.history.length} exports · {hub.schedules.filter(s => s.active).length} active schedules · {hub.shareLinks.length} shared links
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowShare(true)}
              className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
              Share Report
            </button>
            <button
              onClick={() => setShowScheduleModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              New Schedule
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Total Exports', value: hub.history.length, icon: '📤', color: 'text-indigo-600', bg: 'bg-indigo-50' },
            { label: 'Connected Services', value: hub.connectedCount, icon: '🔌', color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Active Schedules', value: hub.schedules.filter(s => s.active).length, icon: '⏰', color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'Shared Links', value: hub.shareLinks.length, icon: '🔗', color: 'text-violet-600', bg: 'bg-violet-50' },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
              <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${c.bg} text-xl mb-3`}>{c.icon}</div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{c.label}</p>
              <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex border-b border-slate-100">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── TEMPLATES TAB ── */}
          {activeTab === 'templates' && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {EXPORT_TEMPLATES.map(template => {
                  const filtered = getExpensesForTemplate(expenses, template);
                  const total = filtered.reduce((s, e) => s + e.amount, 0);
                  const isExporting = exportingId === template.id;

                  return (
                    <div key={template.id} className="group relative border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all">
                      {template.tag && (
                        <div className="absolute top-3 right-3 z-10">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${template.tag === 'Popular' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {template.tag}
                          </span>
                        </div>
                      )}
                      <div
                        className="h-24 flex items-center px-5"
                        style={{ background: `linear-gradient(135deg, ${template.gradientFrom}, ${template.gradientTo})` }}
                      >
                        <span className="text-4xl">{template.icon}</span>
                        <div className="ml-3">
                          <p className="font-bold text-white text-lg leading-tight">{template.name}</p>
                          <span className="text-xs font-semibold text-white/70 uppercase tracking-wide">{template.format}</span>
                        </div>
                      </div>
                      <div className="p-4">
                        <p className="text-sm text-slate-600 mb-4 leading-relaxed">{template.description}</p>
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
                          <span>{filtered.length} record{filtered.length !== 1 ? 's' : ''}</span>
                          <span className="font-semibold text-slate-600">{formatCurrency(total)}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleTemplateExport(template)}
                            disabled={isExporting || filtered.length === 0}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                              filtered.length === 0
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'text-white hover:opacity-90'
                            }`}
                            style={filtered.length > 0 ? { background: `linear-gradient(135deg, ${template.gradientFrom}, ${template.gradientTo})` } : {}}
                          >
                            {isExporting ? (
                              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                            ) : (
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            )}
                            {isExporting ? 'Exporting…' : 'Export'}
                          </button>
                          <button
                            onClick={() => setEmailTemplate(template)}
                            className="px-3 py-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-sm transition-colors"
                            title="Email this report"
                          >📧</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── INTEGRATIONS TAB ── */}
          {activeTab === 'integrations' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold text-slate-900">Connected Services</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Connect your favorite tools for automatic syncing</p>
                </div>
                <span className="text-sm text-slate-500">{hub.connectedCount} of {hub.integrations.length} connected</span>
              </div>
              <div className="space-y-3">
                {hub.integrations.map(integration => {
                  const isConnecting = hub.connectingId === integration.id;
                  const isSyncing = hub.syncingId === integration.id;
                  return (
                    <div key={integration.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${integration.connected ? 'border-slate-200 bg-slate-50/50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0"
                        style={{ background: integration.bgColor }}
                      >
                        {integration.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900">{integration.name}</p>
                          {integration.connected && (
                            <span className="flex items-center gap-1 text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                              Connected
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">{integration.description}</p>
                        {integration.connected && integration.lastSync && (
                          <p className="text-xs text-slate-400 mt-1">
                            Last sync: {timeAgo(integration.lastSync)}
                            {integration.syncedRecords !== undefined && ` · ${integration.syncedRecords} records`}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {integration.connected ? (
                          <>
                            <button
                              onClick={() => hub.syncIntegration(integration.id, expenses.length)}
                              disabled={isSyncing}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-xl border border-slate-200 text-slate-600 hover:bg-white disabled:opacity-50"
                            >
                              {isSyncing ? (
                                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                              ) : (
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                              )}
                              {isSyncing ? 'Syncing…' : 'Sync'}
                            </button>
                            <button
                              onClick={() => hub.disconnectIntegration(integration.id)}
                              className="px-3 py-1.5 text-sm font-medium rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                            >
                              Disconnect
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => hub.connectIntegration(integration.id)}
                            disabled={isConnecting}
                            className="flex items-center gap-2 px-4 py-1.5 text-sm font-semibold rounded-xl text-white disabled:opacity-60"
                            style={{ background: integration.color }}
                          >
                            {isConnecting ? (
                              <><svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Connecting…</>
                            ) : 'Connect'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 p-4 bg-indigo-50 rounded-2xl flex items-start gap-3">
                <span className="text-xl mt-0.5">💡</span>
                <div>
                  <p className="text-sm font-semibold text-indigo-900">Pro Tip</p>
                  <p className="text-sm text-indigo-700 mt-0.5">Connect Google Sheets to keep a live-updating spreadsheet of all your expenses. Every new expense syncs automatically.</p>
                </div>
              </div>
            </div>
          )}

          {/* ── SCHEDULE TAB ── */}
          {activeTab === 'schedule' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold text-slate-900">Automated Exports</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Exports that run automatically on a schedule</p>
                </div>
                <button onClick={() => setShowScheduleModal(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Add Schedule
                </button>
              </div>
              {hub.schedules.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">⏰</div>
                  <p className="font-semibold text-slate-700">No schedules yet</p>
                  <p className="text-sm text-slate-400 mt-1 mb-4">Set up recurring exports to never miss a backup</p>
                  <button onClick={() => setShowScheduleModal(true)} className="px-5 py-2.5 bg-amber-500 text-white rounded-xl text-sm font-semibold hover:bg-amber-600">Create First Schedule</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {hub.schedules.map((s: ExportSchedule) => (
                    <div key={s.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${s.active ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 bg-slate-50/50 opacity-60'}`}>
                      <span className="text-2xl">{s.templateIcon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900">{s.templateName}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${s.active ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500'}`}>{s.frequency}</span>
                          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full uppercase">{s.format}</span>
                        </div>
                        <p className="text-sm text-slate-500 mt-0.5">→ {s.destination} · Next: {s.nextRun} · {s.runCount} run{s.runCount !== 1 ? 's' : ''}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => hub.toggleSchedule(s.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${s.active ? 'border-slate-200 text-slate-600 hover:bg-slate-50' : 'border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100'}`}
                        >
                          {s.active ? 'Pause' : 'Resume'}
                        </button>
                        <button onClick={() => hub.deleteSchedule(s.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {activeTab === 'history' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold text-slate-900">Export History</h3>
                  <p className="text-sm text-slate-500 mt-0.5">{hub.history.length} total exports recorded</p>
                </div>
              </div>
              {hub.history.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <div className="text-4xl mb-3">📜</div>
                  <p className="font-medium">No exports yet</p>
                  <p className="text-sm mt-1">Your export history will appear here</p>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-[23px] top-0 bottom-0 w-px bg-slate-100" />
                  <div className="space-y-4">
                    {hub.history.map((item, idx) => (
                      <div key={item.id} className="relative flex gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 z-10 ${item.status === 'completed' ? 'bg-emerald-50 ring-2 ring-emerald-200' : 'bg-red-50 ring-2 ring-red-200'}`}>
                          {item.templateIcon}
                        </div>
                        <div className={`flex-1 bg-white border rounded-2xl p-4 ${idx === 0 ? 'border-indigo-200 shadow-sm' : 'border-slate-100'}`}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-semibold text-slate-900">{item.templateName}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium uppercase ${item.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{item.status}</span>
                                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full uppercase">{item.format}</span>
                              </div>
                              <p className="text-sm text-slate-500 mt-1">
                                {item.recordCount} records · {formatCurrency(item.totalAmount)} · {item.destination} · {item.size}
                              </p>
                              <p className="text-xs text-slate-400 mt-1 font-mono">{item.filename}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs text-slate-400">{timeAgo(item.timestamp)}</p>
                              {idx === 0 && <span className="text-xs text-indigo-600 font-medium">Latest</span>}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Share Panel */}
      {showShare && (
        <SharePanel
          onClose={() => setShowShare(false)}
          onCreate={(label, expiry) => hub.createShareLink(label, expiry)}
          existingLinks={hub.shareLinks}
          onDelete={hub.deleteShareLink}
        />
      )}

      {/* Email Modal */}
      {emailTemplate && (
        <EmailModal
          template={emailTemplate}
          onClose={() => setEmailTemplate(null)}
          onSend={(recipients, message) => handleEmailSent(emailTemplate, recipients)}
        />
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <ScheduleModal
          onClose={() => setShowScheduleModal(false)}
          onSave={s => { hub.addSchedule(s); showToast('Schedule created!'); }}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}

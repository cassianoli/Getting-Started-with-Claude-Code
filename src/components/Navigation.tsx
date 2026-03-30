'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useExportHub } from '@/hooks/useExportHub';

const NAV_ITEMS = [
  {
    href: '/',
    label: 'Dashboard',
    icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  },
  {
    href: '/expenses',
    label: 'Expenses',
    icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
  },
  {
    href: '/export',
    label: 'Export Hub',
    icon: <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
    badge: true,
  },
];

export default function Navigation() {
  const pathname = usePathname();
  const { connectedCount } = useExportHub();

  return (
    <aside className="w-56 shrink-0 bg-white border-r border-slate-100 flex flex-col p-5 gap-1">
      <div className="mb-5 px-3">
        <span className="text-base font-bold text-slate-900 tracking-tight">💰 ExpenseTracker</span>
      </div>

      {NAV_ITEMS.map(item => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
            {item.badge && connectedCount > 0 && (
              <span className="flex items-center gap-1 text-xs bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-semibold">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                {connectedCount}
              </span>
            )}
          </Link>
        );
      })}

      <div className="mt-auto px-3 pt-4 border-t border-slate-100">
        <p className="text-xs text-slate-400">v3 · Cloud Export</p>
      </div>
    </aside>
  );
}

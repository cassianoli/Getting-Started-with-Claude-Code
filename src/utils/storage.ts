import { Expense } from '@/types';

const STORAGE_KEY = 'expense-tracker-data';

export function loadExpenses(): Expense[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : getSampleData();
  } catch {
    return getSampleData();
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    console.error('Failed to save expenses');
  }
}

function getSampleData(): Expense[] {
  const now = new Date();
  const thisMonth = now.toISOString().slice(0, 7);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7);
  const twoMonths = new Date(now.getFullYear(), now.getMonth() - 2, 1).toISOString().slice(0, 7);

  const samples: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>[] = [
    { amount: 45.50,  category: 'Food',          description: 'Grocery shopping',    date: `${thisMonth}-05` },
    { amount: 120.00, category: 'Bills',          description: 'Electric bill',       date: `${thisMonth}-01` },
    { amount: 35.00,  category: 'Transportation', description: 'Gas station',         date: `${thisMonth}-08` },
    { amount: 89.99,  category: 'Shopping',       description: 'New shoes',           date: `${thisMonth}-12` },
    { amount: 25.00,  category: 'Entertainment',  description: 'Netflix',             date: `${thisMonth}-01` },
    { amount: 67.30,  category: 'Food',           description: 'Restaurant dinner',   date: `${thisMonth}-15` },
    { amount: 200.00, category: 'Bills',          description: 'Internet bill',       date: `${lastMonth}-28` },
    { amount: 55.00,  category: 'Transportation', description: 'Uber rides',          date: `${lastMonth}-20` },
    { amount: 130.00, category: 'Shopping',       description: 'Clothing store',      date: `${lastMonth}-18` },
    { amount: 42.00,  category: 'Food',           description: 'Coffee shop',         date: `${lastMonth}-10` },
    { amount: 80.00,  category: 'Entertainment',  description: 'Concert tickets',     date: `${lastMonth}-05` },
    { amount: 15.99,  category: 'Entertainment',  description: 'Spotify',             date: `${lastMonth}-01` },
    { amount: 320.00, category: 'Bills',          description: 'Rent utilities',      date: `${twoMonths}-28` },
    { amount: 74.50,  category: 'Food',           description: 'Weekly groceries',    date: `${twoMonths}-15` },
    { amount: 22.00,  category: 'Transportation', description: 'Bus pass',            date: `${twoMonths}-01` },
  ];

  return samples.map((s, i) => ({
    ...s,
    id: `sample-${i + 1}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

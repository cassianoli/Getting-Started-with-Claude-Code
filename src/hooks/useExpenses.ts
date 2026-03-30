'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, ExpenseFilter, Category, CategorySummary, CATEGORIES, CATEGORY_COLORS } from '@/types';
import { loadExpenses, saveExpenses } from '@/utils/storage';
import { getCurrentMonth, getMonthRange } from '@/utils/currency';

function generateId(): string {
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const defaultFilter: ExpenseFilter = {
  category: 'All',
  startDate: '',
  endDate: '',
  search: '',
};

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<ExpenseFilter>(defaultFilter);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const data = loadExpenses();
    setExpenses(data);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) saveExpenses(expenses);
  }, [expenses, isLoaded]);

  const addExpense = useCallback((data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newExpense: Expense = {
      ...data,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setExpenses(prev => [newExpense, ...prev]);
    return newExpense;
  }, []);

  const updateExpense = useCallback((id: string, data: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
    setExpenses(prev =>
      prev.map(e => e.id === id ? { ...e, ...data, updatedAt: new Date().toISOString() } : e)
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      if (filter.category !== 'All' && e.category !== filter.category) return false;
      if (filter.startDate && e.date < filter.startDate) return false;
      if (filter.endDate && e.date > filter.endDate) return false;
      if (filter.search) {
        const q = filter.search.toLowerCase();
        if (!e.description.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [expenses, filter]);

  const { start: monthStart, end: monthEnd } = getMonthRange(getCurrentMonth());

  const totalSpending = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);

  const monthlySpending = useMemo(() =>
    expenses.filter(e => e.date >= monthStart && e.date <= monthEnd).reduce((sum, e) => sum + e.amount, 0),
    [expenses, monthStart, monthEnd]
  );

  const categorySummaries = useMemo((): CategorySummary[] => {
    const totals: Partial<Record<Category, { total: number; count: number }>> = {};
    expenses.forEach(e => {
      if (!totals[e.category]) totals[e.category] = { total: 0, count: 0 };
      totals[e.category]!.total += e.amount;
      totals[e.category]!.count += 1;
    });
    return CATEGORIES
      .filter(c => totals[c])
      .map(c => ({
        category: c,
        total: totals[c]!.total,
        count: totals[c]!.count,
        percentage: totalSpending > 0 ? (totals[c]!.total / totalSpending) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [expenses, totalSpending]);

  const topCategory = categorySummaries[0]?.category ?? null;

  return {
    expenses,
    filteredExpenses,
    filter,
    setFilter,
    addExpense,
    updateExpense,
    deleteExpense,
    totalSpending,
    monthlySpending,
    categorySummaries,
    topCategory,
    isLoaded,
  };
}

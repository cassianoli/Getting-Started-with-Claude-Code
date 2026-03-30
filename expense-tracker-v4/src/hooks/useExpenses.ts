'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Expense, ExpenseFilter, CategorySummary, Category, CATEGORIES } from '@/types';
import { loadExpenses, saveExpenses } from '@/utils/storage';

const DEFAULT_FILTER: ExpenseFilter = {
  category: 'All',
  startDate: '',
  endDate: '',
  search: '',
};

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<ExpenseFilter>(DEFAULT_FILTER);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) saveExpenses(expenses);
  }, [expenses, isLoaded]);

  const addExpense = useCallback(
    (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const id = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      setExpenses(prev => [{ ...data, id, createdAt: now, updatedAt: now }, ...prev]);
    },
    []
  );

  const updateExpense = useCallback(
    (id: string, data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
      setExpenses(prev =>
        prev.map(e =>
          e.id === id ? { ...e, ...data, updatedAt: new Date().toISOString() } : e
        )
      );
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
      if (filter.category !== 'All' && e.category !== filter.category) return false;
      if (filter.startDate && e.date < filter.startDate) return false;
      if (filter.endDate && e.date > filter.endDate) return false;
      if (
        filter.search &&
        !e.description.toLowerCase().includes(filter.search.toLowerCase())
      )
        return false;
      return true;
    });
  }, [expenses, filter]);

  const totalSpending = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const monthlySpending = useMemo(() => {
    const month = new Date().toISOString().slice(0, 7);
    return expenses
      .filter(e => e.date.startsWith(month))
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const categorySummaries = useMemo((): CategorySummary[] => {
    const totals: Partial<Record<Category, { total: number; count: number }>> = {};
    for (const e of expenses) {
      if (!totals[e.category]) totals[e.category] = { total: 0, count: 0 };
      totals[e.category]!.total += e.amount;
      totals[e.category]!.count += 1;
    }
    return CATEGORIES.filter(c => totals[c]).map(category => ({
      category,
      total: totals[category]!.total,
      count: totals[category]!.count,
      percentage: totalSpending > 0 ? (totals[category]!.total / totalSpending) * 100 : 0,
    }));
  }, [expenses, totalSpending]);

  const topCategory = useMemo(
    () => categorySummaries.sort((a, b) => b.total - a.total)[0]?.category ?? null,
    [categorySummaries]
  );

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

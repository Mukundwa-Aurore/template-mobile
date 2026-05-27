import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Expense, CreateExpensePayload } from '../types/api';
import * as api from '../services/api';

interface ExpenseContextType {
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  fetchExpenses: () => Promise<void>;
  addExpense: (data: CreateExpensePayload) => Promise<{ success: boolean; error?: string }>;
  removeExpense: (id: string) => Promise<{ success: boolean; error?: string }>;
  getExpense: (id: string) => Promise<Expense | null>;
  clearError: () => void;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within ExpenseProvider');
  }
  return context;
};

export const ExpenseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getAllExpenses();
      setExpenses(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch expenses');
    } finally {
      setIsLoading(false);
    }
  };

  const addExpense = async (data: CreateExpensePayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const newExpense = await api.createExpense(data);
      setExpenses(prev => [...prev, newExpense]);
      return { success: true };
    } catch (err: any) {
      setError(err.message || 'Failed to create expense');
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const removeExpense = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.deleteExpense(id);
      setExpenses(prev => prev.filter(exp => exp.id !== id));
      return { success: true };
    } catch (err: any) {
      setError(err.message || 'Failed to delete expense');
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const getExpense = async (id: string) => {
    try {
      return await api.getExpenseById(id);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch expense');
      return null;
    }
  };

  const clearError = () => setError(null);

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        isLoading,
        error,
        fetchExpenses,
        addExpense,
        removeExpense,
        getExpense,
        clearError,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

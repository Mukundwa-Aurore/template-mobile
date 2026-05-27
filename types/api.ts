// User type from MockAPI
export interface User {
  id: string;
  createdAt: string;
  username: string;
  password: string;
  budget?: number;
  budgets?: Budget[];
}

// Budget configuration per category
export interface Budget {
  category: string;
  amount: number;
  period: string;
}

// Expense type from MockAPI
export interface Expense {
  id: string;
  createdAt: string;
  name: string;
  amount: number | string;
  description: string;
  category?: string;
  date?: string;
  title?: string;
  userId?: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  error?: string;
}

// Expense creation payload
export interface CreateExpensePayload {
  name: string;
  amount: number;
  description: string;
  category?: string;
  date?: string;
  userId?: string;
}

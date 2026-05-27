import axios from 'axios';
import { User, Expense, CreateExpensePayload } from '../types/api';

// Mock data - Since MockAPI subscription expired, using local mock data
const MOCK_USERS: User[] = [
  {
    id: '2',
    createdAt: '2025-02-12T06:51:13.411Z',
    username: 'Rosalyn59@hotmail.com',
    password: 'GjFIrSgyliG8tW5',
    budget: 0,
    budgets: [
      { category: 'Transportation', amount: 100000, period: 'Monthly' },
      { category: 'Food', amount: 200000, period: 'Monthly' },
      { category: 'Housing', amount: 200000, period: 'Monthly' },
    ],
  },
  {
    id: '3',
    createdAt: '2025-02-12T04:28:28.334Z',
    username: 'Maci94@hotmail.com',
    password: 'R0ChVUODGqjwaAF',
  },
  {
    id: '4',
    createdAt: '2025-02-11T17:45:50.993Z',
    username: 'Jessy17@hotmail.com',
    password: 'Z8dUJaJvPoy4Ahm',
  },
  {
    id: '5',
    createdAt: '2025-02-11T15:39:06.277Z',
    username: 'Winona88@gmail.com',
    password: 'K1WhMnOMjFPMk7J',
  },
];

let MOCK_EXPENSES: Expense[] = [
  {
    id: '36',
    createdAt: '2025-05-26T16:25:04.876Z',
    name: 'test',
    amount: '200',
    description: 'testing',
  },
  {
    id: '37',
    createdAt: '2025-02-11T14:47:00.000Z',
    name: 'Cathy Kessler MD',
    amount: '658.89',
    description: 'XSS',
  },
];

// Base URL for MockAPI (fallback)
const BASE_URL = 'https://67ac71475853dfff53dab929.mockapi.io/api/v1';
// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Authentication - Task 1
export const loginUser = async (username: string, password: string): Promise<User | null> => {
  try {
    console.log('[LOGIN] Starting login attempt for:', username);
    
    // Using local mock data (MockAPI subscription expired)
    console.log('[LOGIN] Using local mock data...');
    
    // Find user with matching username and password
    const user = MOCK_USERS.find(
      u => u.username === username && u.password === password
    );

    if (!user) {
      console.warn(`[LOGIN] No user found matching username: ${username}`);
      console.warn('[LOGIN] Available usernames:', MOCK_USERS.map(u => u.username));
      return null;
    }

    console.log(`[LOGIN] ✅ User authenticated successfully: ${username}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return user;
  } catch (error: any) {
    console.error('[LOGIN] ❌ Login error details:', error?.message || error);
    console.error('[LOGIN] Error stack:', error?.stack);
    throw new Error(`Login failed: ${error?.message || 'Please check your credentials.'}`);
  }
};

// Create Expense - Task 2
export const createExpense = async (expenseData: CreateExpensePayload): Promise<Expense> => {
  try {
    console.log('[CREATE_EXPENSE] Creating new expense with data:', expenseData);
    
    // Using local mock data
    const newExpense: Expense = {
      id: (MOCK_EXPENSES.length + 1).toString(),
      createdAt: new Date().toISOString(),
      ...expenseData,
    };
    
    MOCK_EXPENSES.push(newExpense);
    console.log('[CREATE_EXPENSE] ✅ Expense created:', newExpense);
    
    return newExpense;
  } catch (error) {
    console.error('Create expense error:', error);
    throw new Error('Failed to create expense. Please try again.');
  }
};

// Get Expense Details - Task 3
export const getExpenseById = async (expenseId: string): Promise<Expense> => {
  try {
    console.log('[GET_EXPENSE] Fetching expense:', expenseId);
    
    const expense = MOCK_EXPENSES.find(e => e.id === expenseId);
    
    if (!expense) {
      throw new Error(`Expense with ID ${expenseId} not found`);
    }
    
    console.log('[GET_EXPENSE] ✅ Expense found:', expense);
    return expense;
  } catch (error) {
    console.error('Get expense error:', error);
    throw new Error('Failed to fetch expense details.');
  }
};

// Get All Expenses - Task 4
export const getAllExpenses = async (): Promise<Expense[]> => {
  try {
    console.log('[GET_ALL_EXPENSES] Fetching all expenses...');
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    console.log('[GET_ALL_EXPENSES] ✅ Fetched', MOCK_EXPENSES.length, 'expenses');
    return MOCK_EXPENSES;
  } catch (error) {
    console.error('Get expenses error:', error);
    throw new Error('Failed to fetch expenses.');
  }
};

// Delete Expense - Task 5
export const deleteExpense = async (expenseId: string): Promise<void> => {
  try {
    console.log('[DELETE_EXPENSE] Deleting expense:', expenseId);
    
    const index = MOCK_EXPENSES.findIndex(e => e.id === expenseId);
    
    if (index === -1) {
      throw new Error(`Expense with ID ${expenseId} not found`);
    }
    
    MOCK_EXPENSES.splice(index, 1);
    console.log('[DELETE_EXPENSE] ✅ Expense deleted');
  } catch (error) {
    console.error('Delete expense error:', error);
    throw new Error('Failed to delete expense.');
  }
};

// Get User by ID
export const getUserById = async (userId: string): Promise<User> => {
  try {
    console.log('[GET_USER] Fetching user:', userId);
    
    const user = MOCK_USERS.find(u => u.id === userId);
    
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }
    
    console.log('[GET_USER] ✅ User found:', user.username);
    return user;
  } catch (error) {
    console.error('Get user error:', error);
    throw new Error('Failed to fetch user data.');
  }
};

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
}

export interface Budget {
  category: string;
  limit: number;
  spent: number;
  percentage: number;
}

export interface Category {
  name: string;
  color: string;
  icon: string;
}

export interface MonthlyData {
  month: string;
  totalSpent: number;
  budgetTotal: number;
  categories: Record<string, number>;
}
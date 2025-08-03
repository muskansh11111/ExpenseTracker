import React, { useState, useEffect } from 'react';
import { Expense, Budget } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getCurrentMonth, isInCurrentMonth } from './utils/dateUtils';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import BudgetManager from './components/BudgetManager';
import Analytics from './components/Analytics';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', []);
  const [budgetLimits, setBudgetLimits] = useLocalStorage<Record<string, number>>('budgetLimits', {});

  // Calculate budgets with current spending
  const budgets: Budget[] = Object.entries(budgetLimits).map(([category, limit]) => {
    const spent = expenses
      .filter(expense => expense.category === category && isInCurrentMonth(expense.date))
      .reduce((sum, expense) => sum + expense.amount, 0);
    
    return {
      category,
      limit,
      spent,
      percentage: limit > 0 ? (spent / limit) * 100 : 0,
    };
  });

  const handleAddExpense = (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setExpenses(prev => [newExpense, ...prev]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(expense => expense.id !== id));
  };

  const handleUpdateBudget = (category: string, limit: number) => {
    setBudgetLimits(prev => ({
      ...prev,
      [category]: limit,
    }));
  };

  const handleDeleteBudget = (category: string) => {
    setBudgetLimits(prev => {
      const newLimits = { ...prev };
      delete newLimits[category];
      return newLimits;
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard expenses={expenses} budgets={budgets} />;
      case 'expenses':
        return <ExpenseList expenses={expenses} onDeleteExpense={handleDeleteExpense} />;
      case 'budgets':
        return (
          <BudgetManager
            budgets={budgets}
            onUpdateBudget={handleUpdateBudget}
            onDeleteBudget={handleDeleteBudget}
          />
        );
      case 'analytics':
        return <Analytics expenses={expenses} />;
      default:
        return <Dashboard expenses={expenses} budgets={budgets} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      <ExpenseForm onAddExpense={handleAddExpense} />
    </div>
  );
}

export default App;
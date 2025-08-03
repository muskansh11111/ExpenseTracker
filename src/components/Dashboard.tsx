import React from 'react';
import { Expense, Budget } from '../types';
import { formatCurrency, getCurrentMonth, getMonthName } from '../utils/dateUtils';
import { TrendingUp, TrendingDown, AlertTriangle, DollarSign } from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
  budgets: Budget[];
}

export default function Dashboard({ expenses, budgets }: DashboardProps) {
  const currentMonth = getCurrentMonth();
  const currentMonthExpenses = expenses.filter(expense => 
    expense.date.startsWith(currentMonth)
  );

  const totalSpent = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalBudget = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  const budgetUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  const overBudgetCategories = budgets.filter(budget => budget.percentage > 100);
  const nearLimitCategories = budgets.filter(budget => budget.percentage > 80 && budget.percentage <= 100);

  const avgDailySpend = currentMonthExpenses.length > 0 
    ? totalSpent / new Date().getDate() 
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          {getMonthName(currentMonth)}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalSpent)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Budget Used</p>
              <p className="text-2xl font-bold text-gray-900">{budgetUsed.toFixed(1)}%</p>
            </div>
            <div className={`p-3 rounded-lg ${budgetUsed > 100 ? 'bg-red-100' : budgetUsed > 80 ? 'bg-yellow-100' : 'bg-green-100'}`}>
              {budgetUsed > 100 ? (
                <TrendingUp className="h-6 w-6 text-red-600" />
              ) : (
                <TrendingDown className="h-6 w-6 text-green-600" />
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Daily</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(avgDailySpend)}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Transactions</p>
              <p className="text-2xl font-bold text-gray-900">{currentMonthExpenses.length}</p>
            </div>
            <div className="p-3 bg-indigo-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(overBudgetCategories.length > 0 || nearLimitCategories.length > 0) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <h2 className="text-lg font-semibold text-gray-900">Budget Alerts</h2>
          </div>

          <div className="space-y-3">
            {overBudgetCategories.map((budget) => (
              <div key={budget.category} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div>
                  <p className="font-medium text-red-800">{budget.category}</p>
                  <p className="text-sm text-red-600">Over budget by {formatCurrency(budget.spent - budget.limit)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-800">{budget.percentage.toFixed(1)}%</p>
                  <p className="text-sm text-red-600">{formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}</p>
                </div>
              </div>
            ))}

            {nearLimitCategories.map((budget) => (
              <div key={budget.category} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div>
                  <p className="font-medium text-yellow-800">{budget.category}</p>
                  <p className="text-sm text-yellow-600">Approaching budget limit</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-yellow-800">{budget.percentage.toFixed(1)}%</p>
                  <p className="text-sm text-yellow-600">{formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Expenses */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Expenses</h2>
        {currentMonthExpenses.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No expenses recorded this month</p>
        ) : (
          <div className="space-y-3">
            {currentMonthExpenses.slice(0, 5).map((expense) => (
              <div key={expense.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <div>
                    <p className="font-medium text-gray-900">{expense.description}</p>
                    <p className="text-sm text-gray-500">{expense.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatCurrency(expense.amount)}</p>
                  <p className="text-sm text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
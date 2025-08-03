import React, { useState } from 'react';
import { Budget } from '../types';
import { defaultCategories } from '../data/categories';
import { formatCurrency } from '../utils/dateUtils';
import { Target, Edit3, Trash2, Plus } from 'lucide-react';

interface BudgetManagerProps {
  budgets: Budget[];
  onUpdateBudget: (category: string, limit: number) => void;
  onDeleteBudget: (category: string) => void;
}

export default function BudgetManager({ budgets, onUpdateBudget, onDeleteBudget }: BudgetManagerProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBudget, setNewBudget] = useState({ category: '', limit: '' });

  const availableCategories = defaultCategories.filter(
    cat => !budgets.some(budget => budget.category === cat.name)
  );

  const handleEdit = (budget: Budget) => {
    setEditingCategory(budget.category);
    setEditAmount(budget.limit.toString());
  };

  const handleSave = (category: string) => {
    const amount = parseFloat(editAmount);
    if (amount > 0) {
      onUpdateBudget(category, amount);
    }
    setEditingCategory(null);
    setEditAmount('');
  };

  const handleCancel = () => {
    setEditingCategory(null);
    setEditAmount('');
  };

  const handleAddBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(newBudget.limit);
    if (newBudget.category && amount > 0) {
      onUpdateBudget(newBudget.category, amount);
      setNewBudget({ category: '', limit: '' });
      setShowAddForm(false);
    }
  };

  const getStatusColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-500';
    if (percentage >= 80) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getStatusBg = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-50 border-red-200';
    if (percentage >= 80) return 'bg-yellow-50 border-yellow-200';
    return 'bg-green-50 border-green-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Budget Manager</h1>
        {availableCategories.length > 0 && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Budget
          </button>
        )}
      </div>

      {/* Add Budget Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Budget</h2>
          <form onSubmit={handleAddBudget} className="flex gap-4">
            <select
              value={newBudget.category}
              onChange={(e) => setNewBudget(prev => ({ ...prev, category: e.target.value }))}
              required
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select category</option>
              {availableCategories.map((category) => (
                <option key={category.name} value={category.name}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                value={newBudget.limit}
                onChange={(e) => setNewBudget(prev => ({ ...prev, limit: e.target.value }))}
                placeholder="Budget limit"
                step="0.01"
                min="0"
                required
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Budget List */}
      {budgets.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No budgets set</h3>
          <p className="text-gray-500 mb-6">Start by setting budget limits for your spending categories</p>
          {availableCategories.length > 0 && (
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Set Your First Budget
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {budgets.map((budget) => {
            const category = defaultCategories.find(cat => cat.name === budget.category);
            const isEditing = editingCategory === budget.category;

            return (
              <div
                key={budget.category}
                className={`bg-white rounded-xl shadow-sm border p-6 transition-all duration-200 ${getStatusBg(budget.percentage)}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{category?.icon}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">{budget.category}</h3>
                      <p className="text-sm text-gray-600">
                        {formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">$</span>
                          <input
                            type="number"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            step="0.01"
                            min="0"
                            className="w-24 pl-6 pr-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <button
                          onClick={() => handleSave(budget.category)}
                          className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancel}
                          className="px-2 py-1 text-gray-600 hover:bg-gray-100 text-sm rounded transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="text-right">
                          <p className="font-bold text-lg text-gray-900">
                            {budget.percentage.toFixed(1)}%
                          </p>
                        </div>
                        <button
                          onClick={() => handleEdit(budget)}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDeleteBudget(budget.category)}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div
                    className={`h-3 rounded-full transition-all duration-300 ${getStatusColor(budget.percentage)}`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                  ></div>
                </div>

                {budget.percentage > 100 && (
                  <p className="text-sm text-red-600 font-medium">
                    Over budget by {formatCurrency(budget.spent - budget.limit)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
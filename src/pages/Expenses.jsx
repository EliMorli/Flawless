import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Receipt, Calendar, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import ExpenseForm from "../components/forms/ExpenseForm";

export default function ExpensesPage() {
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPaid, setFilterPaid] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list('-date'),
    initialData: [],
  });

  const createExpenseMutation = useMutation({
    mutationFn: (expenseData) => base44.entities.Expense.create(expenseData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      setShowForm(false);
    },
  });

  const categories = [
    "Subcontractor", "Materials", "Payroll", "Office", 
    "Equipment", "Permit", "Utilities", "Insurance", 
    "Marketing", "Other"
  ];

  const filteredExpenses = expenses.filter(exp => {
    const categoryMatch = filterCategory === 'all' || exp.category === filterCategory;
    const paidMatch = filterPaid === 'all' || 
      (filterPaid === 'paid' && exp.paid) || 
      (filterPaid === 'unpaid' && !exp.paid);
    return categoryMatch && paidMatch;
  });

  const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
  const unpaidExpenses = expenses.filter(exp => !exp.paid).reduce((sum, exp) => sum + (exp.amount || 0), 0);
  const paidThisMonth = expenses
    .filter(exp => exp.paid && exp.payment_date)
    .reduce((sum, exp) => sum + (exp.amount || 0), 0);

  const getCategoryColor = (category) => {
    const colors = {
      'Subcontractor': '#E5DEFF',
      'Materials': '#D4E9F7',
      'Payroll': '#FFE8F0',
      'Office': '#FFF4D6',
      'Equipment': '#D4F4DD',
      'Permit': '#FFE5D9',
      'Utilities': '#E5DEFF',
      'Insurance': '#D4E9F7',
      'Marketing': '#FFE8F0',
      'Other': '#FFF4D6',
    };
    return colors[category] || '#E5DEFF';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Expenses</h1>
            <p className="text-sm sm:text-base text-gray-600">Track and manage business expenses</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="clay-button rounded-[18px] border-0 bg-[#FFF4D6] hover:bg-[#EFE4C6] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Expense
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total Expenses</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{expenses.length}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total Amount</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totalExpenses.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Unpaid</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#E06B8F]">${unpaidExpenses.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Paid This Month</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">${paidThisMonth.toLocaleString()}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setFilterCategory('all')}
            className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap ${
              filterCategory === 'all' ? 'bg-[#E5DEFF]' : 'bg-white/60'
            }`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap`}
              style={{ 
                backgroundColor: filterCategory === cat ? getCategoryColor(cat) : 'rgba(255,255,255,0.6)'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {['all', 'paid', 'unpaid'].map(status => (
            <button
              key={status}
              onClick={() => setFilterPaid(status)}
              className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold ${
                filterPaid === status ? 'bg-[#D4F4DD]' : 'bg-white/60'
              }`}
            >
              {status === 'all' ? 'All Status' : status === 'paid' ? 'Paid' : 'Unpaid'}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <ExpenseForm
          onSubmit={(data) => createExpenseMutation.mutate(data)}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Expenses List */}
      <div className="grid gap-4">
        {filteredExpenses.map((expense) => (
          <div
            key={expense.id}
            className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
            style={{ backgroundColor: getCategoryColor(expense.category) }}
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex-1 w-full">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="clay-shadow-sm bg-white/80 rounded-[12px] sm:rounded-[14px] p-2 sm:p-2.5 flex-shrink-0">
                      <Receipt className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base sm:text-lg font-bold text-gray-800 break-words">{expense.vendor_name}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">{expense.category}</p>
                    </div>
                  </div>
                  <span 
                    className={`clay-shadow-sm rounded-[10px] sm:rounded-[12px] px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold flex items-center gap-2 self-start sm:self-auto whitespace-nowrap ${
                      expense.paid ? 'bg-[#6BA583] text-white' : 'bg-white/80 text-gray-700'
                    }`}
                  >
                    {expense.paid ? (
                      <>
                        <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                        Paid
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                        Unpaid
                      </>
                    )}
                  </span>
                </div>

                {expense.notes && (
                  <p className="text-xs sm:text-sm text-gray-600 clay-inset bg-white/30 rounded-[12px] sm:rounded-[14px] p-3 mb-3 break-words">
                    {expense.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span>Expense: {format(new Date(expense.date), 'MMM d, yyyy')}</span>
                  </div>
                  {expense.paid && expense.payment_date && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span>Paid: {format(new Date(expense.payment_date), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                  {expense.payment_method && (
                    <span className="clay-shadow-sm bg-white/80 rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold whitespace-nowrap">
                      {expense.payment_method}
                    </span>
                  )}
                  </div>
                  </div>

                  <div className="text-left sm:text-right w-full sm:w-auto sm:ml-6">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Amount</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800">
                  ${expense.amount.toLocaleString()}
                  </p>
                  </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
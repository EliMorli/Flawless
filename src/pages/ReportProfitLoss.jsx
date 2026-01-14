import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, TrendingUp, TrendingDown } from "lucide-react";
import { format, parseISO, isWithinInterval, startOfMonth, endOfMonth } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportProfitLoss() {
  const [dateFrom, setDateFrom] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: [],
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list(),
    initialData: [],
  });

  const { data: payrolls = [] } = useQuery({
    queryKey: ['payrolls'],
    queryFn: () => base44.entities.Payroll.list(),
    initialData: [],
  });

  const metrics = useMemo(() => {
    const filteredInvoices = invoices.filter(inv => {
      const date = inv.paid_date ? parseISO(inv.paid_date) : null;
      return date ? isWithinInterval(date, {
        start: parseISO(dateFrom),
        end: parseISO(dateTo)
      }) : false;
    });

    const filteredExpenses = expenses.filter(exp => {
      if (!exp.paid) return false;
      const date = exp.payment_date ? parseISO(exp.payment_date) : (exp.date ? parseISO(exp.date) : null);
      return date ? isWithinInterval(date, {
        start: parseISO(dateFrom),
        end: parseISO(dateTo)
      }) : false;
    });

    const filteredPayrolls = payrolls.filter(pay => {
      if (!pay.paid) return false;
      const date = pay.payment_date ? parseISO(pay.payment_date) : (pay.week_start ? parseISO(pay.week_start) : null);
      return date ? isWithinInterval(date, {
        start: parseISO(dateFrom),
        end: parseISO(dateTo)
      }) : false;
    });

    const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);
    
    const expensesByCategory = {};
    filteredExpenses.forEach(exp => {
      const cat = exp.category || 'Other';
      expensesByCategory[cat] = (expensesByCategory[cat] || 0) + (exp.amount || 0);
    });

    const totalPayroll = filteredPayrolls.reduce((sum, pay) => sum + (pay.gross_pay || 0), 0);
    
    // Add payroll to expenses category
    if (totalPayroll > 0) {
      expensesByCategory['Payroll'] = totalPayroll;
    }
    
    const totalExpenses = Object.values(expensesByCategory).reduce((sum, amt) => sum + amt, 0);
    
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalExpenses,
      totalPayroll,
      expensesByCategory,
      netProfit,
      profitMargin,
    };
  }, [invoices, expenses, payrolls, dateFrom, dateTo]);

  const chartData = [
    { name: 'Revenue', amount: metrics.totalRevenue, fill: '#6BA583' },
    { name: 'Expenses', amount: metrics.totalExpenses, fill: '#E06B8F' },
    { name: 'Net Profit', amount: metrics.netProfit, fill: metrics.netProfit >= 0 ? '#5B9BD5' : '#FF6B6B' },
  ];

  const expenseBreakdown = Object.entries(metrics.expensesByCategory).map(([category, amount]) => ({
    category,
    amount,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Profit & Loss Statement</h1>
            <p className="text-sm sm:text-base text-gray-600">Revenue, expenses, and net profit analysis</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export P&L
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">From Date</label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">To Date</label>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[14px] p-2">
              <TrendingUp className="w-5 h-5 text-[#6BA583]" />
            </div>
            <p className="text-sm font-medium text-gray-600">Total Revenue</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${metrics.totalRevenue.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[14px] p-2">
              <TrendingDown className="w-5 h-5 text-[#E06B8F]" />
            </div>
            <p className="text-sm font-medium text-gray-600">Total Expenses</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${metrics.totalExpenses.toLocaleString()}</p>
        </div>

        <div className={`clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 ${metrics.netProfit >= 0 ? 'bg-[#D4E9F7]' : 'bg-[#FFE5D9]'}`}>
          <p className="text-sm font-medium text-gray-600 mb-2">Net Profit</p>
          <p className={`text-3xl sm:text-4xl font-bold ${metrics.netProfit >= 0 ? 'text-[#5B9BD5]' : 'text-[#E06B8F]'}`}>
            ${metrics.netProfit.toLocaleString()}
          </p>
        </div>

        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Profit Margin</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{metrics.profitMargin.toFixed(1)}%</p>
        </div>
      </div>

      {/* Revenue vs Expenses Chart */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Revenue vs Expenses</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Bar dataKey="amount" fill="#8884d8">
              {chartData.map((entry, index) => (
                <Bar key={`bar-${index}`} dataKey="amount" fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Expense Breakdown */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Expense Breakdown</h2>
        <div className="space-y-3">
          {expenseBreakdown.map((item) => (
            <div key={item.category} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4 flex items-center justify-between">
              <span className="font-semibold text-gray-700">{item.category}</span>
              <span className="text-lg font-bold text-gray-800">${item.amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
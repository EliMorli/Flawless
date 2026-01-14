import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, TrendingUp, TrendingDown } from "lucide-react";
import { format, parseISO, isWithinInterval, eachMonthOfInterval, startOfMonth, endOfMonth } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportCashFlow() {
  const [dateFrom, setDateFrom] = useState(format(new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));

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

  const cashFlowData = useMemo(() => {
    const months = eachMonthOfInterval({
      start: parseISO(dateFrom),
      end: parseISO(dateTo)
    });

    return months.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);

      const monthInvoices = invoices.filter(inv => {
        const date = inv.paid_date ? parseISO(inv.paid_date) : null;
        return date ? isWithinInterval(date, { start: monthStart, end: monthEnd }) : false;
      });

      const monthExpenses = expenses.filter(exp => {
        const date = exp.payment_date ? parseISO(exp.payment_date) : null;
        return date ? isWithinInterval(date, { start: monthStart, end: monthEnd }) : false;
      });

      const cashIn = monthInvoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);
      const cashOut = monthExpenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
      const netCash = cashIn - cashOut;

      return {
        month: format(month, 'MMM yyyy'),
        cashIn,
        cashOut,
        netCash,
      };
    });
  }, [invoices, expenses, dateFrom, dateTo]);

  const totals = useMemo(() => {
    return cashFlowData.reduce((acc, month) => ({
      totalCashIn: acc.totalCashIn + month.cashIn,
      totalCashOut: acc.totalCashOut + month.cashOut,
      netCashFlow: acc.netCashFlow + month.netCash,
    }), { totalCashIn: 0, totalCashOut: 0, netCashFlow: 0 });
  }, [cashFlowData]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Cash Flow Statement</h1>
            <p className="text-sm sm:text-base text-gray-600">Track money in and money out over time</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export Report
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[14px] p-2">
              <TrendingUp className="w-5 h-5 text-[#6BA583]" />
            </div>
            <p className="text-sm font-medium text-gray-600">Total Cash In</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totals.totalCashIn.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[14px] p-2">
              <TrendingDown className="w-5 h-5 text-[#E06B8F]" />
            </div>
            <p className="text-sm font-medium text-gray-600">Total Cash Out</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totals.totalCashOut.toLocaleString()}</p>
        </div>

        <div className={`clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 ${totals.netCashFlow >= 0 ? 'bg-[#D4E9F7]' : 'bg-[#FFE5D9]'}`}>
          <p className="text-sm font-medium text-gray-600 mb-2">Net Cash Flow</p>
          <p className={`text-3xl sm:text-4xl font-bold ${totals.netCashFlow >= 0 ? 'text-[#5B9BD5]' : 'text-[#E06B8F]'}`}>
            ${totals.netCashFlow.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Cash Flow Chart */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Cash Flow Over Time</h2>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={cashFlowData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} angle={-45} textAnchor="end" height={80} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Legend />
            <Line type="monotone" dataKey="cashIn" stroke="#6BA583" strokeWidth={2} name="Cash In" />
            <Line type="monotone" dataKey="cashOut" stroke="#E06B8F" strokeWidth={2} name="Cash Out" />
            <Line type="monotone" dataKey="netCash" stroke="#5B9BD5" strokeWidth={3} name="Net Cash Flow" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly Breakdown */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Monthly Breakdown</h2>
        <div className="space-y-3">
          {cashFlowData.map((month) => (
            <div key={month.month} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base font-bold text-gray-800">{month.month}</h3>
                <span className={`text-lg font-bold ${month.netCash >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                  ${month.netCash.toLocaleString()}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Cash In</p>
                  <p className="font-semibold text-[#6BA583]">${month.cashIn.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Cash Out</p>
                  <p className="font-semibold text-[#E06B8F]">${month.cashOut.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
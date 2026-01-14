import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, AlertCircle } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

export default function ReportARAging() {
  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list('-due_date'),
    initialData: [],
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: [],
  });

  const agingData = useMemo(() => {
    const today = new Date();
    const buckets = {
      current: 0,
      days30: 0,
      days60: 0,
      days90: 0,
      days90plus: 0,
    };

    const unpaidInvoices = invoices.filter(inv => {
      const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
      return remaining > 0;
    });

    unpaidInvoices.forEach(inv => {
      const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
      const dueDate = new Date(inv.due_date);
      const daysPastDue = differenceInDays(today, dueDate);

      if (daysPastDue <= 0) {
        buckets.current += remaining;
      } else if (daysPastDue <= 30) {
        buckets.days30 += remaining;
      } else if (daysPastDue <= 60) {
        buckets.days60 += remaining;
      } else if (daysPastDue <= 90) {
        buckets.days90 += remaining;
      } else {
        buckets.days90plus += remaining;
      }
    });

    const totalAR = Object.values(buckets).reduce((sum, val) => sum + val, 0);

    return {
      buckets,
      totalAR,
      unpaidInvoices,
    };
  }, [invoices]);

  const chartData = [
    { name: 'Current', value: agingData.buckets.current, fill: '#6BA583' },
    { name: '1-30 Days', value: agingData.buckets.days30, fill: '#FFF4D6' },
    { name: '31-60 Days', value: agingData.buckets.days60, fill: '#FFE5D9' },
    { name: '61-90 Days', value: agingData.buckets.days90, fill: '#FFE8F0' },
    { name: '90+ Days', value: agingData.buckets.days90plus, fill: '#E06B8F' },
  ].filter(item => item.value > 0);

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.contact_name || client?.company_name || 'Unknown';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">A/R Aging Report</h1>
            <p className="text-sm sm:text-base text-gray-600">Outstanding accounts receivable by age</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#6BA583] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs font-medium text-white mb-2">Current</p>
          <p className="text-2xl sm:text-3xl font-bold text-white">${agingData.buckets.current.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#FFF4D6] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs font-medium text-gray-600 mb-2">1-30 Days</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-800">${agingData.buckets.days30.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs font-medium text-gray-600 mb-2">31-60 Days</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-800">${agingData.buckets.days60.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs font-medium text-gray-600 mb-2">61-90 Days</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-800">${agingData.buckets.days90.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#E06B8F] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs font-medium text-white mb-2">90+ Days</p>
          <p className="text-2xl sm:text-3xl font-bold text-white">${agingData.buckets.days90plus.toLocaleString()}</p>
        </div>
      </div>

      {/* Total AR */}
      <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6 text-center">
        <p className="text-lg font-medium text-gray-600 mb-2">Total Accounts Receivable</p>
        <p className="text-5xl font-bold text-gray-800">${agingData.totalAR.toLocaleString()}</p>
      </div>

      {/* Aging Chart */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">A/R Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={100}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Unpaid Invoices List */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Unpaid Invoices</h2>
        <div className="space-y-3">
          {agingData.unpaidInvoices.map((invoice) => {
            const remaining = (invoice.amount || 0) - (invoice.paid_amount || 0);
            const daysPastDue = differenceInDays(new Date(), new Date(invoice.due_date));
            const isOverdue = daysPastDue > 0;

            return (
              <div key={invoice.id} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-base font-bold text-gray-800">Invoice #{invoice.invoice_number}</h3>
                      {isOverdue && (
                        <span className="clay-shadow-sm bg-[#FFE8F0] rounded-[10px] px-2 py-1 text-xs font-semibold text-[#E06B8F] flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {daysPastDue} days overdue
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">Client: {getClientName(invoice.client_id)}</p>
                    <p className="text-xs text-gray-500">Due: {format(new Date(invoice.due_date), 'MMM d, yyyy')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600 mb-1">Amount Due</p>
                    <p className="text-2xl font-bold text-[#E06B8F]">${remaining.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
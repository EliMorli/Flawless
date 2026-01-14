import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, Briefcase } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportProjectProfitability() {
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list(),
    initialData: [],
  });

  const { data: changeOrders = [] } = useQuery({
    queryKey: ['changeOrders'],
    queryFn: () => base44.entities.ChangeOrder.list(),
    initialData: [],
  });

  const profitabilityData = useMemo(() => {
    return projects.map(project => {
      const projectExpenses = expenses.filter(e => e.project_id === project.id);
      const totalExpenses = projectExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
      
      const projectChangeOrders = changeOrders.filter(co => co.project_id === project.id && co.status === 'Approved');
      const totalChangeOrders = projectChangeOrders.reduce((sum, co) => sum + (co.amount || 0), 0);
      
      const totalRevenue = (project.contract_total || 0) + totalChangeOrders;
      const profit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100) : 0;
      
      return {
        name: project.project_name || 'Unnamed',
        revenue: totalRevenue,
        expenses: totalExpenses,
        profit,
        profitMargin,
        stage: project.stage,
      };
    })
    .filter(p => p.revenue > 0)
    .sort((a, b) => b.profit - a.profit);
  }, [projects, expenses, changeOrders]);

  const topProjects = profitabilityData.slice(0, 10);

  const totals = profitabilityData.reduce((acc, proj) => ({
    totalRevenue: acc.totalRevenue + proj.revenue,
    totalExpenses: acc.totalExpenses + proj.expenses,
    totalProfit: acc.totalProfit + proj.profit,
  }), { totalRevenue: 0, totalExpenses: 0, totalProfit: 0 });

  const avgMargin = totals.totalRevenue > 0 ? (totals.totalProfit / totals.totalRevenue) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Project Profitability</h1>
            <p className="text-sm sm:text-base text-gray-600">Analyze profit margins across all projects</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Total Revenue</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totals.totalRevenue.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Total Expenses</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totals.totalExpenses.toLocaleString()}</p>
        </div>

        <div className={`clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 ${totals.totalProfit >= 0 ? 'bg-[#D4F4DD]' : 'bg-[#FFE5D9]'}`}>
          <p className="text-sm font-medium text-gray-600 mb-2">Total Profit</p>
          <p className={`text-3xl sm:text-4xl font-bold ${totals.totalProfit >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
            ${totals.totalProfit.toLocaleString()}
          </p>
        </div>

        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Avg Margin</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{avgMargin.toFixed(1)}%</p>
        </div>
      </div>

      {/* Top 10 Projects Chart */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Top 10 Most Profitable Projects</h2>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={topProjects}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={100} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Legend />
            <Bar dataKey="revenue" fill="#D4E9F7" name="Revenue" />
            <Bar dataKey="expenses" fill="#FFE8F0" name="Expenses" />
            <Bar dataKey="profit" fill="#6BA583" name="Profit" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* All Projects List */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">All Projects</h2>
        <div className="space-y-3">
          {profitabilityData.map((project, index) => (
            <div key={index} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className="clay-shadow-sm bg-white/90 rounded-[12px] p-2">
                    <Briefcase className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-800 mb-1">{project.name}</h3>
                    <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-2 py-1 text-xs font-semibold text-gray-700">
                      {project.stage}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600 mb-1">Profit Margin</p>
                  <p className={`text-2xl font-bold ${project.profitMargin >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                    {project.profitMargin.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Revenue</p>
                  <p className="font-semibold text-gray-800">${project.revenue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Expenses</p>
                  <p className="font-semibold text-gray-800">${project.expenses.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Profit</p>
                  <p className={`font-semibold ${project.profit >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                    ${project.profit.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
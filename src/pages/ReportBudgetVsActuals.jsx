import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, AlertCircle, CheckCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportBudgetVsActuals() {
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

  const budgetData = useMemo(() => {
    return projects
      .filter(p => p.contract_total > 0)
      .map(project => {
        const budget = project.contract_total || 0;
        const projectExpenses = expenses.filter(e => e.project_id === project.id);
        const actualCosts = projectExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        
        const variance = budget - actualCosts;
        const variancePercent = budget > 0 ? ((variance / budget) * 100) : 0;
        const status = variancePercent >= 0 ? 'Under Budget' : 'Over Budget';
        
        return {
          name: project.project_name || 'Unnamed',
          budget,
          actual: actualCosts,
          variance,
          variancePercent,
          status,
          stage: project.stage,
        };
      })
      .sort((a, b) => Math.abs(b.variancePercent) - Math.abs(a.variancePercent));
  }, [projects, expenses]);

  const summary = budgetData.reduce((acc, proj) => ({
    totalBudget: acc.totalBudget + proj.budget,
    totalActual: acc.totalActual + proj.actual,
    underBudget: acc.underBudget + (proj.variance > 0 ? 1 : 0),
    overBudget: acc.overBudget + (proj.variance < 0 ? 1 : 0),
  }), { totalBudget: 0, totalActual: 0, underBudget: 0, overBudget: 0 });

  const totalVariance = summary.totalBudget - summary.totalActual;

  const topVariances = budgetData.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Budget vs. Actuals</h1>
            <p className="text-sm sm:text-base text-gray-600">Compare budgeted amounts to actual spending</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Total Budget</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${summary.totalBudget.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Total Actual</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${summary.totalActual.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Under Budget</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">{summary.underBudget}</p>
          <p className="text-xs text-gray-600 mt-1">projects</p>
        </div>

        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Over Budget</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#E06B8F]">{summary.overBudget}</p>
          <p className="text-xs text-gray-600 mt-1">projects</p>
        </div>
      </div>

      {/* Total Variance */}
      <div className={`clay-shadow rounded-[20px] p-6 text-center ${totalVariance >= 0 ? 'bg-[#D4F4DD]' : 'bg-[#FFE5D9]'}`}>
        <p className="text-lg font-medium text-gray-600 mb-2">Total Variance</p>
        <p className={`text-5xl font-bold ${totalVariance >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
          ${Math.abs(totalVariance).toLocaleString()}
        </p>
        <p className="text-sm text-gray-600 mt-2">
          {totalVariance >= 0 ? 'Under Budget' : 'Over Budget'}
        </p>
      </div>

      {/* Budget Variance Chart */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Top 10 Projects by Variance</h2>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={topVariances}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={100} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Legend />
            <Bar dataKey="budget" fill="#D4E9F7" name="Budget" />
            <Bar dataKey="actual" fill="#FFE8F0" name="Actual" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* All Projects List */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">All Projects</h2>
        <div className="space-y-3">
          {budgetData.map((project, index) => (
            <div key={index} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-base font-bold text-gray-800">{project.name}</h3>
                    <span className={`clay-shadow-sm rounded-[10px] px-2 py-1 text-xs font-semibold flex items-center gap-1 ${
                      project.variance >= 0 ? 'bg-[#D4F4DD] text-[#6BA583]' : 'bg-[#FFE8F0] text-[#E06B8F]'
                    }`}>
                      {project.variance >= 0 ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                      {project.status}
                    </span>
                  </div>
                  <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-2 py-1 text-xs font-semibold text-gray-700">
                    {project.stage}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600 mb-1">Variance</p>
                  <p className={`text-2xl font-bold ${project.variance >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                    {project.variancePercent.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Budget</p>
                  <p className="font-semibold text-gray-800">${project.budget.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Actual</p>
                  <p className="font-semibold text-gray-800">${project.actual.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600">Variance</p>
                  <p className={`font-semibold ${project.variance >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                    ${Math.abs(project.variance).toLocaleString()}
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
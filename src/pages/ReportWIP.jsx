import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, Briefcase, Clock } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function ReportWIP() {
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

  const wipData = useMemo(() => {
    const activeStages = ['In Progress', 'Inspection'];
    
    return projects
      .filter(p => activeStages.includes(p.stage))
      .map(project => {
        const projectExpenses = expenses.filter(e => e.project_id === project.id);
        const totalCosts = projectExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
        
        const projectChangeOrders = changeOrders.filter(co => co.project_id === project.id && co.status === 'Approved');
        const totalChangeOrders = projectChangeOrders.reduce((sum, co) => sum + (co.amount || 0), 0);
        
        const totalContractValue = (project.contract_total || 0) + totalChangeOrders;
        const totalInvoiced = project.total_invoiced || 0;
        const totalCollected = project.total_collected || 0;
        
        const unbilledRevenue = totalContractValue - totalInvoiced;
        const uncollectedRevenue = totalInvoiced - totalCollected;
        
        const completionPercent = totalContractValue > 0 ? (totalCosts / totalContractValue) * 100 : 0;
        
        const daysInProgress = project.start_date 
          ? differenceInDays(new Date(), new Date(project.start_date))
          : 0;
        
        return {
          name: project.project_name || 'Unnamed',
          stage: project.stage,
          contractValue: totalContractValue,
          costsToDate: totalCosts,
          invoiced: totalInvoiced,
          collected: totalCollected,
          unbilledRevenue,
          uncollectedRevenue,
          completionPercent,
          daysInProgress,
          startDate: project.start_date,
          targetEndDate: project.target_end_date,
        };
      })
      .sort((a, b) => b.contractValue - a.contractValue);
  }, [projects, expenses, changeOrders]);

  const totals = wipData.reduce((acc, proj) => ({
    totalContractValue: acc.totalContractValue + proj.contractValue,
    totalCosts: acc.totalCosts + proj.costsToDate,
    totalUnbilled: acc.totalUnbilled + proj.unbilledRevenue,
    totalUncollected: acc.totalUncollected + proj.uncollectedRevenue,
  }), { totalContractValue: 0, totalCosts: 0, totalUnbilled: 0, totalUncollected: 0 });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Work in Progress (WIP)</h1>
            <p className="text-sm sm:text-base text-gray-600">Active projects and revenue recognition</p>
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
          <p className="text-sm font-medium text-gray-600 mb-2">Active Projects</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{wipData.length}</p>
        </div>

        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Total WIP Value</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totals.totalContractValue.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#FFF4D6] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Unbilled Revenue</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totals.totalUnbilled.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Uncollected</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totals.totalUncollected.toLocaleString()}</p>
        </div>
      </div>

      {/* Projects List */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Active Projects</h2>
        <div className="space-y-4">
          {wipData.map((project, index) => (
            <div key={index} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className="clay-shadow-sm bg-white/90 rounded-[12px] p-2">
                    <Briefcase className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-800 mb-1">{project.name}</h3>
                    <div className="flex items-center gap-2">
                      <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-2 py-1 text-xs font-semibold text-gray-700">
                        {project.stage}
                      </span>
                      {project.daysInProgress > 0 && (
                        <span className="clay-shadow-sm bg-[#D4E9F7] rounded-[10px] px-2 py-1 text-xs font-semibold text-gray-700 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {project.daysInProgress} days
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600 mb-1">Completion</p>
                  <p className="text-2xl font-bold text-gray-800">{project.completionPercent.toFixed(0)}%</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
                <div>
                  <p className="text-gray-600 text-xs">Contract Value</p>
                  <p className="font-semibold text-gray-800">${project.contractValue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs">Costs to Date</p>
                  <p className="font-semibold text-gray-800">${project.costsToDate.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs">Invoiced</p>
                  <p className="font-semibold text-gray-800">${project.invoiced.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs">Collected</p>
                  <p className="font-semibold text-[#6BA583]">${project.collected.toLocaleString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="clay-inset bg-white/30 rounded-[12px] p-2">
                  <p className="text-gray-600 text-xs mb-1">Unbilled Revenue</p>
                  <p className="font-bold text-[#E06B8F]">${project.unbilledRevenue.toLocaleString()}</p>
                </div>
                <div className="clay-inset bg-white/30 rounded-[12px] p-2">
                  <p className="text-gray-600 text-xs mb-1">Uncollected Revenue</p>
                  <p className="font-bold text-[#E06B8F]">${project.uncollectedRevenue.toLocaleString()}</p>
                </div>
              </div>

              {project.targetEndDate && (
                <div className="mt-2 text-xs text-gray-600">
                  Target Completion: {format(new Date(project.targetEndDate), 'MMM d, yyyy')}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
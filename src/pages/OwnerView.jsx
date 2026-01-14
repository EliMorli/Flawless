
import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Briefcase, 
  AlertCircle,
  Calendar,
  ArrowRight
} from "lucide-react";
import { format, addDays, differenceInDays } from "date-fns";
import KPICard from "../components/dashboard/KPICard";

export default function OwnerView() {
  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: invoices = [], isLoading: loadingInvoices } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: [],
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list(),
    initialData: [],
  });

  const today = new Date();
  const next7Days = addDays(today, 7);

  // Calculate KPIs
  const totalAR = invoices.reduce((sum, inv) => {
    const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
    return sum + (remaining > 0 ? remaining : 0);
  }, 0);

  const totalAP = expenses
    .filter(exp => !exp.paid)
    .reduce((sum, exp) => sum + (exp.amount || 0), 0);

  const profitMTD = projects.reduce((sum, p) => sum + (p.profit_to_date || 0), 0);

  const moneyInNext7 = invoices.reduce((sum, inv) => {
    const dueDate = new Date(inv.due_date);
    const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
    if (remaining > 0 && dueDate >= today && dueDate <= next7Days) {
      return sum + remaining;
    }
    return sum;
  }, 0);

  const moneyOutNext7 = expenses.reduce((sum, exp) => {
    if (!exp.paid) {
      const expDate = new Date(exp.date);
      if (expDate >= today && expDate <= next7Days) {
        return sum + (exp.amount || 0);
      }
    }
    return sum;
  }, 0);

  const netCashForecast = moneyInNext7 - moneyOutNext7;

  const activeProjects = projects.filter(p => 
    ['Estimate', 'In Progress', 'Inspection', 'Invoiced'].includes(p.stage)
  ).length;

  const projectsOverBudget = projects.filter(p => {
    if (p.contract_total && p.subs_cost_to_date + p.materials_cost_to_date + p.general_expenses_to_date > 0) {
      const totalCost = p.subs_cost_to_date + p.materials_cost_to_date + p.general_expenses_to_date;
      return totalCost > 0.9 * p.contract_total;
    }
    return false;
  }).length;

  const projectsDelayed = projects.filter(p => {
    if (p.target_end_date && p.stage === 'In Progress') {
      return new Date(p.target_end_date) < today;
    }
    return false;
  }).length;

  // Generate alerts
  const alerts = [];
  
  const overdueInvoices = invoices.filter(inv => {
    const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
    return remaining > 0 && new Date(inv.due_date) < today;
  });

  if (overdueInvoices.length > 0) {
    const total = overdueInvoices.reduce((sum, inv) => sum + ((inv.amount || 0) - (inv.paid_amount || 0)), 0);
    alerts.push({
      type: 'invoice_overdue',
      message: `${overdueInvoices.length} invoices overdue totaling $${total.toLocaleString()}`,
      priority: 'high'
    });
  }

  if (projectsOverBudget > 0) {
    alerts.push({
      type: 'project_cost_warning',
      message: `${projectsOverBudget} projects exceeded 90% budget`,
      priority: 'medium'
    });
  }

  if (projectsDelayed > 0) {
    alerts.push({
      type: 'project_delayed',
      message: `${projectsDelayed} projects behind schedule`,
      priority: 'medium'
    });
  }

  // Action feed
  const actionFeed = [];
  
  const invoicesDueToday = invoices.filter(inv => {
    const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
    const dueDate = new Date(inv.due_date);
    return remaining > 0 && format(dueDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
  });

  if (invoicesDueToday.length > 0) {
    const total = invoicesDueToday.reduce((sum, inv) => sum + ((inv.amount || 0) - (inv.paid_amount || 0)), 0);
    actionFeed.push({
      message: `Invoices due today: ${invoicesDueToday.length} ($${total.toLocaleString()} total)`,
      icon: DollarSign,
      color: '#FFE8F0'
    });
  }

  const unpaidExpensesThisWeek = expenses.filter(exp => {
    if (!exp.paid) {
      const expDate = new Date(exp.date);
      return expDate >= today && expDate <= next7Days;
    }
    return false;
  });

  if (unpaidExpensesThisWeek.length > 0) {
    const total = unpaidExpensesThisWeek.reduce((sum, e) => sum + (e.amount || 0), 0);
    actionFeed.push({
      message: `Expenses to pay this week: ${unpaidExpensesThisWeek.length} ($${total.toLocaleString()} total)`,
      icon: AlertCircle,
      color: '#FFF4D6'
    });
  }

  if (projectsDelayed > 0) {
    actionFeed.push({
      message: `${projectsDelayed} projects behind target completion date`,
      icon: Calendar,
      color: '#FFE5D9'
    });
  }

  const isLoading = loadingProjects || loadingInvoices || loadingExpenses;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[28px] p-4 sm:p-6 lg:p-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-2">Owner's View</h1>
        <p className="text-xs sm:text-sm text-gray-600">
          {format(today, 'EEEE, MMMM d, yyyy')} • Executive Dashboard
        </p>
      </div>

      {/* Key Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <KPICard
          title="Total AR (Open)"
          value={isLoading ? "..." : `$${totalAR.toLocaleString()}`}
          icon={DollarSign}
          color="#FFE8F0"
          subtitle="Outstanding receivables"
        />
        <KPICard
          title="Total AP (Unpaid)"
          value={isLoading ? "..." : `$${totalAP.toLocaleString()}`}
          icon={AlertCircle}
          color="#FFF4D6"
          subtitle="Pending payments"
        />
        <KPICard
          title="Profit MTD"
          value={isLoading ? "..." : `$${profitMTD.toLocaleString()}`}
          icon={TrendingUp}
          color="#D4F4DD"
          subtitle="Month to date profit"
        />
      </div>

      {/* Cash Flow Forecast */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[28px] p-4 sm:p-6 lg:p-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">7-Day Cash Flow Forecast</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-2">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-[#6BA583]" />
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-600">Money In</p>
            </div>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">${moneyInNext7.toLocaleString()}</p>
            <p className="text-[10px] sm:text-xs text-gray-600 mt-1">Expected next 7 days</p>
          </div>

          <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-2">
                <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-[#E06B8F]" />
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-600">Money Out</p>
            </div>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">${moneyOutNext7.toLocaleString()}</p>
            <p className="text-[10px] sm:text-xs text-gray-600 mt-1">Due next 7 days</p>
          </div>

          <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-2">
                <DollarSign className={`w-4 h-4 sm:w-5 sm:h-5 ${netCashForecast >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`} />
              </div>
              <p className="text-xs sm:text-sm font-medium text-gray-600">Net Forecast</p>
            </div>
            <p className={`text-2xl sm:text-3xl lg:text-4xl font-bold ${netCashForecast >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
              ${netCashForecast.toLocaleString()}
            </p>
            <p className="text-[10px] sm:text-xs text-gray-600 mt-1">7-day net cash</p>
          </div>
        </div>
      </div>

      {/* Business Health & Alerts */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Business Health */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[28px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Business Health</h2>
          <div className="space-y-3 sm:space-y-4">
            <div className="clay-button rounded-[16px] sm:rounded-[18px] p-3 sm:p-4" style={{ backgroundColor: '#E5DEFF' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                  <span className="font-semibold text-sm sm:text-base text-gray-800">Active Projects</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold text-gray-800">{activeProjects}</span>
              </div>
            </div>

            <div className="clay-button rounded-[16px] sm:rounded-[18px] p-3 sm:p-4" style={{ backgroundColor: '#FFE8F0' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                  <span className="font-semibold text-sm sm:text-base text-gray-800">Over Budget</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold text-[#E06B8F]">{projectsOverBudget}</span>
              </div>
            </div>

            <div className="clay-button rounded-[16px] sm:rounded-[18px] p-3 sm:p-4" style={{ backgroundColor: '#FFF4D6' }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                  <span className="font-semibold text-sm sm:text-base text-gray-800">Behind Schedule</span>
                </div>
                <span className="text-xl sm:text-2xl font-bold text-gray-800">{projectsDelayed}</span>
              </div>
            </div>

            {overdueInvoices.length > 0 && (
              <div className="clay-button rounded-[16px] sm:rounded-[18px] p-3 sm:p-4" style={{ backgroundColor: '#FFE5D9' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                    <span className="font-semibold text-sm sm:text-base text-gray-800">Overdue Invoices</span>
                  </div>
                  <span className="text-xl sm:text-2xl font-bold text-[#E06B8F]">{overdueInvoices.length}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Alerts & Actions */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[28px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Priority Alerts</h2>
          
          {alerts.length === 0 && actionFeed.length === 0 ? (
            <div className="text-center py-6 sm:py-8">
              <div className="clay-shadow-sm bg-[#D4F4DD] rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-[#6BA583]" />
              </div>
              <p className="text-sm sm:text-base text-gray-700 font-semibold">All Good!</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">No urgent items require attention</p>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {alerts.map((alert, index) => (
                <div
                  key={index}
                  className="clay-button rounded-[16px] sm:rounded-[18px] p-3 sm:p-4"
                  style={{ 
                    backgroundColor: alert.priority === 'high' ? '#FFE8F0' : '#FFF4D6' 
                  }}
                >
                  <div className="flex items-start gap-2 sm:gap-3">
                    <AlertCircle className={`w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 mt-0.5 ${
                      alert.priority === 'high' ? 'text-[#E06B8F]' : 'text-gray-700'
                    }`} />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 text-xs sm:text-sm">{alert.message}</p>
                      <p className="text-[10px] sm:text-xs text-gray-600 mt-0.5 capitalize">{alert.type.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                </div>
              ))}

              {actionFeed.map((action, index) => (
                <div
                  key={`action-${index}`}
                  className="clay-button rounded-[16px] sm:rounded-[18px] p-3 sm:p-4"
                  style={{ backgroundColor: action.color }}
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="clay-shadow-sm bg-white/90 rounded-[10px] sm:rounded-[14px] p-1.5 sm:p-2">
                      <action.icon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-gray-800 flex-1">{action.message}</p>
                    <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="clay-shadow bg-white/60 rounded-[16px] sm:rounded-[20px] p-3 sm:p-4 text-center">
        <p className="text-xs sm:text-sm text-gray-600">
          Last updated: {format(today, 'MMMM d, yyyy h:mm a')}
        </p>
      </div>
    </div>
  );
}

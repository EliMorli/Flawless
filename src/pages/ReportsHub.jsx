import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  DollarSign, 
  Briefcase, 
  TrendingUp, 
  Wrench,
  ChevronRight 
} from "lucide-react";

const reportCategories = [
  { 
    title: "Financial Reports", 
    description: "Overview of company finances, P&L, AR, cash flow", 
    icon: DollarSign, 
    bgColor: "#E5DEFF",
    reports: [
      { name: "Profit & Loss (P&L)", url: createPageUrl("ReportProfitLoss") },
      { name: "Accounts Receivable (A/R) Aging", url: createPageUrl("ReportARAging") },
      { name: "Cash Flow Statement", url: createPageUrl("ReportCashFlow") },
      { name: "Revenue by Client", url: createPageUrl("ReportRevenueByClient") },
    ]
  },
  { 
    title: "Project Reports", 
    description: "Track project profitability, budget vs actuals, and WIP", 
    icon: Briefcase, 
    bgColor: "#D4E9F7",
    reports: [
      { name: "Project Profitability", url: createPageUrl("ReportProjectProfitability") },
      { name: "Budget vs. Actuals", url: createPageUrl("ReportBudgetVsActuals") },
      { name: "Work in Progress (WIP)", url: createPageUrl("ReportWIP") },
    ]
  },
  { 
    title: "Sales & Leads Reports", 
    description: "Analyze lead sources, conversion rates, and sales pipeline", 
    icon: TrendingUp, 
    bgColor: "#FFE5D9",
    reports: [
      { name: "Lead Source Performance", url: createPageUrl("ReportLeadSource") },
      { name: "Sales Pipeline", url: createPageUrl("ReportSalesPipeline") },
    ]
  },
  { 
    title: "Operational Reports", 
    description: "Monitor technician performance and job efficiency", 
    icon: Wrench, 
    bgColor: "#D4F4DD",
    reports: [
      { name: "Technician Performance", url: createPageUrl("ReportTechnicianPerformance") },
    ]
  },
];

export default function ReportsHub() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Reports Hub</h1>
        <p className="text-sm sm:text-base text-gray-600">Access data-driven insights across your business operations</p>
      </div>

      {/* Report Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportCategories.map((category) => (
          <div 
            key={category.title} 
            className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-6"
          >
            <div className="flex items-center gap-4 mb-4">
              <div 
                className="clay-shadow-sm rounded-[16px] p-3"
                style={{ backgroundColor: category.bgColor }}
              >
                <category.icon className="w-6 h-6 text-gray-700" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">{category.title}</h2>
                <p className="text-sm text-gray-600">{category.description}</p>
              </div>
            </div>
            <div className="space-y-3">
              {category.reports.map((report) => (
                <Link
                  key={report.name}
                  to={report.url}
                  className="flex items-center justify-between clay-button bg-white/50 hover:bg-white/70 rounded-[16px] p-3 transition-all duration-200"
                >
                  <span className="font-medium text-gray-700">{report.name}</span>
                  <ChevronRight className="w-5 h-5 text-gray-500" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
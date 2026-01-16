
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  DollarSign,
  Receipt,
  Sparkles,
  Building2,
  FileEdit,
  Wallet,
  MessageSquare,
  Menu,
  X,
  CheckSquare,
  Settings as SettingsIcon,
  TrendingUp,
  Calendar,
  Truck,
  ClipboardList,
  UserCircle
} from "lucide-react";

const navigationItems = [
  { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
  { title: "Schedule", url: createPageUrl("Schedule"), icon: Calendar },
  { title: "Dispatch", url: createPageUrl("Dispatching"), icon: Truck },
  { title: "Field View", url: createPageUrl("TechnicianView"), icon: UserCircle },
  { title: "Reports", url: createPageUrl("ReportsHub"), icon: TrendingUp },
  { title: "Leads", url: createPageUrl("Leads"), icon: Sparkles },
  { title: "Estimates", url: createPageUrl("Estimates"), icon: FileText },
  { title: "Clients", url: createPageUrl("Clients"), icon: Users },
  { title: "Projects", url: createPageUrl("Projects"), icon: Briefcase },
  { title: "Invoices", url: createPageUrl("Invoices"), icon: FileText },
  { title: "Expenses", url: createPageUrl("Expenses"), icon: Receipt },
  { title: "Change Orders", url: createPageUrl("ChangeOrders"), icon: FileEdit },
  { title: "Purchase Orders", url: createPageUrl("PurchaseOrders"), icon: ClipboardList },
  { title: "Subcontractors", url: createPageUrl("Subcontractors"), icon: Users },
  { title: "Payroll", url: createPageUrl("Payroll"), icon: Wallet },
  { title: "Tasks", url: createPageUrl("Tasks"), icon: CheckSquare },
  { title: "Checklists", url: createPageUrl("JobChecklists"), icon: ClipboardList },
  { title: "Communications", url: createPageUrl("Communications"), icon: MessageSquare },
  { title: "Customer Portal", url: createPageUrl("CustomerPortal"), icon: Building2 },
  { title: "Automation", url: createPageUrl("Automation"), icon: Sparkles },
  { title: "Settings", url: createPageUrl("Settings"), icon: SettingsIcon },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between p-4">
          <Link to={createPageUrl("Dashboard")} className="cursor-pointer">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/690268157e32285007e61fbe/2e57a3c13_Screenshot2026-01-12at33656PM.png"
              alt="Flawless Remodeling Inc."
              className="h-10 w-auto object-contain"
            />
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            {sidebarOpen ? <X className="w-6 h-6 text-gray-600" /> : <Menu className="w-6 h-6 text-gray-600" />}
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 z-50 transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-gray-100 hidden lg:block">
            <Link to={createPageUrl("Dashboard")} className="cursor-pointer">
              <img
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/690268157e32285007e61fbe/2e57a3c13_Screenshot2026-01-12at33656PM.png"
                alt="Flawless Remodeling Inc. Logo"
                className="h-16 w-auto object-contain mx-auto"
              />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 pt-20 lg:pt-4">
            <div className="space-y-1">
              {navigationItems.map((item) => {
                const isActive = location.pathname === item.url;
                return (
                  <Link
                    key={item.title}
                    to={item.url}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                      ${isActive
                        ? 'bg-green-50 text-green-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <item.icon className={`w-5 h-5 ${isActive ? 'text-green-600' : 'text-gray-400'}`} />
                    {item.title}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Owner View Button */}
          <div className="p-4 border-t border-gray-100">
            <Link
              to={createPageUrl("OwnerView")}
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-3 rounded-lg bg-green-50 hover:bg-green-100 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Owner View</p>
                <p className="text-xs text-gray-500">Executive Dashboard</p>
              </div>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pt-20 lg:pt-0 lg:ml-64 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}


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
  Settings as SettingsIcon, // Added SettingsIcon import
  TrendingUp // Added TrendingUp import for Reports
} from "lucide-react";

const navigationItems = [
  { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard, color: "#E5DEFF" },
  { title: "Schedule", url: createPageUrl("Schedule"), icon: LayoutDashboard, color: "#D4E9F7" },
  { title: "Dispatch", url: createPageUrl("Dispatching"), icon: Building2, color: "#FFE5D9" },
  { title: "Field View", url: createPageUrl("TechnicianView"), icon: Building2, color: "#D4F4DD" },
  { title: "Reports", url: createPageUrl("ReportsHub"), icon: TrendingUp, color: "#FFE8F0" },
  { title: "Automation", url: createPageUrl("Automation"), icon: Sparkles, color: "#D4F4DD" },
  { title: "Leads", url: createPageUrl("Leads"), icon: Sparkles, color: "#FFE5D9" },
  { title: "Estimates", url: createPageUrl("Estimates"), icon: FileText, color: "#D4E9F7" },
  { title: "Clients", url: createPageUrl("Clients"), icon: Users, color: "#D4F4DD" },
  { title: "Projects", url: createPageUrl("Projects"), icon: Briefcase, color: "#D4E9F7" },
  { title: "Change Orders", url: createPageUrl("ChangeOrders"), icon: FileEdit, color: "#E5DEFF" },
  { title: "Invoices", url: createPageUrl("Invoices"), icon: FileText, color: "#FFE8F0" },
  { title: "Expenses", url: createPageUrl("Expenses"), icon: Receipt, color: "#FFF4D6" },
  { title: "POs", url: createPageUrl("PurchaseOrders"), icon: FileText, color: "#E5DEFF" },
  { title: "Subs", url: createPageUrl("Subcontractors"), icon: Users, color: "#FFE8F0" },
  { title: "Payroll", url: createPageUrl("Payroll"), icon: Wallet, color: "#D4F4DD" },
  { title: "Portal", url: createPageUrl("CustomerPortal"), icon: Building2, color: "#D4E9F7" },
  { title: "Tasks", url: createPageUrl("Tasks"), icon: CheckSquare, color: "#E5DEFF" },
  { title: "Checklists", url: createPageUrl("JobChecklists"), icon: CheckSquare, color: "#FFF4D6" },
  { title: "Coms", url: createPageUrl("Communications"), icon: MessageSquare, color: "#D4E9F7" },
  { title: "Settings", url: createPageUrl("Settings"), icon: SettingsIcon, color: "#FFE5D9" },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8FF] via-[#F9FAFB] to-[#F0F9FF]">
      <style>{`
        .clay-shadow {
          box-shadow: 
            8px 8px 20px rgba(163, 177, 198, 0.15),
            -8px -8px 20px rgba(255, 255, 255, 0.9),
            inset 2px 2px 6px rgba(255, 255, 255, 0.4);
        }
        .clay-shadow-sm {
          box-shadow: 
            4px 4px 12px rgba(163, 177, 198, 0.12),
            -4px -4px 12px rgba(255, 255, 255, 0.8);
        }
        .clay-inset {
          box-shadow: 
            inset 4px 4px 12px rgba(163, 177, 198, 0.15),
            inset -4px -4px 12px rgba(255, 255, 255, 0.9);
        }
        .clay-button {
          box-shadow: 
            6px 6px 16px rgba(163, 177, 198, 0.18),
            -6px -6px 16px rgba(255, 255, 255, 0.95);
          transition: all 0.3s ease;
        }
        .clay-button:hover {
          box-shadow: 
            4px 4px 10px rgba(163, 177, 198, 0.2),
            -4px -4px 10px rgba(255, 255, 255, 0.98);
          transform: translateY(-2px);
        }
        .clay-button:active {
          box-shadow: 
            inset 4px 4px 10px rgba(163, 177, 198, 0.2),
            inset -4px -4px 10px rgba(255, 255, 255, 0.8);
          transform: translateY(0);
        }
        .nav-item-active {
          box-shadow: 
            inset 4px 4px 12px rgba(163, 177, 198, 0.18),
            inset -4px -4px 12px rgba(255, 255, 255, 0.7);
        }
      `}</style>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 clay-shadow bg-white/90 backdrop-blur-sm">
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
            className="clay-button bg-white/80 rounded-[14px] p-2"
          >
            {sidebarOpen ? <X className="w-6 h-6 text-gray-700" /> : <Menu className="w-6 h-6 text-gray-700" />}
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
        fixed left-0 top-0 h-screen w-72 p-4 sm:p-6 backdrop-blur-sm overflow-hidden z-50 transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <div className="clay-shadow bg-white/60 rounded-[28px] h-full p-4 sm:p-6 flex flex-col overflow-hidden">
          {/* Logo - Desktop Only */}
          <div className="mb-6 flex-shrink-0 hidden lg:flex justify-center">
            <Link to={createPageUrl("Dashboard")} className="cursor-pointer">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/690268157e32285007e61fbe/2e57a3c13_Screenshot2026-01-12at33656PM.png" 
                alt="Flawless Remodeling Inc. Logo" 
                className="h-20 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin' }}>
            {navigationItems.map((item) => {
              const isActive = location.pathname === item.url;
              return (
                <Link
                  key={item.title}
                  to={item.url}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    block rounded-[18px] p-3 sm:p-4 transition-all duration-300
                    ${isActive 
                      ? 'nav-item-active bg-white/50' 
                      : 'clay-button bg-white/40 hover:bg-white/50'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="clay-shadow-sm rounded-[14px] p-2"
                      style={{ backgroundColor: item.color }}
                    >
                      <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                    </div>
                    <span className={`font-semibold text-sm sm:text-base ${isActive ? 'text-gray-800' : 'text-gray-700'}`}>
                      {item.title}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Owner View Button */}
          <div className="mt-4 flex-shrink-0">
            <Link
              to={createPageUrl("OwnerView")}
              onClick={() => setSidebarOpen(false)}
              className="block clay-shadow-sm bg-gradient-to-br from-[#D4F4DD] to-[#D4E9F7] rounded-[20px] p-3 sm:p-4 hover:scale-[1.02] transition-transform"
            >
              <div className="flex items-center gap-3">
                <div className="clay-shadow-sm bg-white/90 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-[#6BA583]" />
                </div>
                <div>
                  <p className="font-semibold text-xs sm:text-sm text-gray-800">Owner View</p>
                  <p className="text-[10px] sm:text-xs text-gray-600">Executive Dashboard</p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pt-20 lg:pt-0 lg:ml-72 p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}

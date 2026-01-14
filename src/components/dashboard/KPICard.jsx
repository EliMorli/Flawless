import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function KPICard({ title, value, trend, icon: Icon, color, subtitle }) {
  const isPositive = trend && trend > 0;
  
  return (
    <div 
      className="clay-shadow rounded-[24px] p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.02]"
      style={{ backgroundColor: color }}
    >
      {/* Background decoration */}
      <div className="absolute -right-8 -top-8 w-32 h-32 clay-inset rounded-full opacity-20" />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="clay-shadow-sm bg-white/90 rounded-[16px] p-3">
            <Icon className="w-6 h-6 text-gray-700" />
          </div>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 clay-shadow-sm rounded-[12px] px-3 py-1 ${isPositive ? 'bg-[#D4F4DD]' : 'bg-[#FFE8F0]'}`}>
              {isPositive ? (
                <TrendingUp className="w-4 h-4 text-[#6BA583]" />
              ) : (
                <TrendingDown className="w-4 h-4 text-[#E06B8F]" />
              )}
              <span className={`text-sm font-semibold ${isPositive ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                {Math.abs(trend)}%
              </span>
            </div>
          )}
        </div>
        
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-800 mb-1">{value}</h3>
          {subtitle && (
            <p className="text-xs text-gray-600">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}
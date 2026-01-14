import React from "react";
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react";

export default function BudgetTracking({ 
  budget, 
  actual, 
  label, 
  category = "general" 
}) {
  const variance = budget > 0 ? actual - budget : 0;
  const variancePercent = budget > 0 ? ((variance / budget) * 100).toFixed(1) : 0;
  const usagePercent = budget > 0 ? Math.min((actual / budget) * 100, 100) : 0;
  
  const isOverBudget = actual > budget;
  const isNearBudget = !isOverBudget && actual > budget * 0.9;

  const getCategoryColor = () => {
    if (isOverBudget) return '#FFE8F0';
    if (isNearBudget) return '#FFF4D6';
    return '#D4F4DD';
  };

  return (
    <div 
      className="clay-shadow rounded-[16px] p-4"
      style={{ backgroundColor: getCategoryColor() }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-sm font-semibold text-gray-700">{label}</p>
          <p className="text-xs text-gray-600 mt-1">
            Budget: ${budget.toLocaleString()}
          </p>
        </div>
        <div className="text-right">
          <p className={`text-2xl font-bold ${isOverBudget ? 'text-[#E06B8F]' : 'text-gray-800'}`}>
            ${actual.toLocaleString()}
          </p>
          <div className="flex items-center gap-1 mt-1">
            {isOverBudget ? (
              <>
                <TrendingUp className="w-3 h-3 text-[#E06B8F]" />
                <span className="text-xs font-semibold text-[#E06B8F]">
                  +{variancePercent}%
                </span>
              </>
            ) : variance < 0 ? (
              <>
                <TrendingDown className="w-3 h-3 text-[#6BA583]" />
                <span className="text-xs font-semibold text-[#6BA583]">
                  {variancePercent}%
                </span>
              </>
            ) : (
              <span className="text-xs text-gray-600">On budget</span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="h-2 bg-white/50 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-500 ${
              isOverBudget ? 'bg-[#E06B8F]' : isNearBudget ? 'bg-[#F0B429]' : 'bg-[#6BA583]'
            }`}
            style={{ width: `${Math.min(usagePercent, 100)}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600">
            {usagePercent.toFixed(0)}% used
          </span>
          <span className={`font-semibold ${isOverBudget ? 'text-[#E06B8F]' : 'text-gray-600'}`}>
            ${(budget - actual).toLocaleString()} {isOverBudget ? 'over' : 'remaining'}
          </span>
        </div>
      </div>

      {isOverBudget && (
        <div className="mt-3 clay-shadow-sm bg-white/80 rounded-[12px] p-2 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-[#E06B8F] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-gray-700">
            Over budget by ${Math.abs(variance).toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}
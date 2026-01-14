import React from "react";
import { CheckCircle, Clock, Bell, Zap, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AutomationRule({ rule, onToggle, onDelete }) {
  const triggerIcons = {
    invoice_overdue: Clock,
    project_stage_change: Zap,
    lead_follow_up: Bell,
    task_deadline: Clock,
    payment_received: CheckCircle,
  };

  const Icon = triggerIcons[rule.trigger] || Zap;

  return (
    <div className={`clay-shadow rounded-[20px] p-4 transition-all ${rule.enabled ? 'bg-white/60' : 'bg-gray-100/60'}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3 flex-1">
          <div 
            className={`clay-shadow-sm rounded-[14px] p-2.5 ${rule.enabled ? 'bg-[#D4F4DD]' : 'bg-gray-200'}`}
          >
            <Icon className={`w-5 h-5 ${rule.enabled ? 'text-[#6BA583]' : 'text-gray-500'}`} />
          </div>
          <div className="flex-1">
            <h4 className={`font-semibold ${rule.enabled ? 'text-gray-800' : 'text-gray-500'}`}>
              {rule.name}
            </h4>
            <p className={`text-sm mt-1 ${rule.enabled ? 'text-gray-600' : 'text-gray-400'}`}>
              {rule.description}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs clay-shadow-sm bg-white/80 rounded-[8px] px-2 py-1 text-gray-700">
                {rule.action}
              </span>
              {rule.frequency && (
                <span className="text-xs text-gray-500">
                  • {rule.frequency}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <button
            onClick={() => onToggle(rule.id)}
            className={`clay-button rounded-[12px] px-4 py-2 text-sm font-semibold transition-all ${
              rule.enabled 
                ? 'bg-[#D4F4DD] text-[#6BA583]' 
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            {rule.enabled ? 'Enabled' : 'Disabled'}
          </button>
          <button
            onClick={() => onDelete(rule.id)}
            className="clay-shadow-sm bg-white/80 rounded-[12px] p-2 hover:bg-[#FFE8F0] transition-colors"
          >
            <Trash2 className="w-4 h-4 text-gray-700" />
          </button>
        </div>
      </div>
    </div>
  );
}
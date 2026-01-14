import React from "react";
import { Mail, Bell, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";

export default function RecentActions({ actions }) {
  const actionIcons = {
    email: Mail,
    notification: Bell,
    status_update: CheckCircle,
    reminder: Clock,
  };

  return (
    <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Automated Actions</h3>
      
      {actions.length === 0 ? (
        <div className="text-center py-8 clay-inset bg-white/30 rounded-[16px]">
          <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 text-sm">No automated actions yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {actions.map((action, index) => {
            const Icon = actionIcons[action.type] || Bell;
            return (
              <div key={index} className="clay-inset bg-white/30 rounded-[14px] p-3">
                <div className="flex items-start gap-3">
                  <div 
                    className="clay-shadow-sm rounded-[10px] p-2"
                    style={{ backgroundColor: '#D4E9F7' }}
                  >
                    <Icon className="w-4 h-4 text-gray-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">{action.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{action.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(action.timestamp), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  <div className="clay-shadow-sm bg-[#D4F4DD] rounded-[8px] px-2 py-1">
                    <span className="text-xs font-semibold text-[#6BA583]">
                      {action.status}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
import React from "react";
import { AlertCircle, Clock, CheckCircle, ArrowRight, Check } from "lucide-react";

export default function ActionFeed({ actions, onCompleteTask }) {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#FFE5D9';
      case 'high': return '#FFE8F0';
      case 'normal': return '#D4E9F7';
      default: return '#D4F4DD';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent': return AlertCircle;
      case 'high': return Clock;
      default: return CheckCircle;
    }
  };

  const getTypeLabel = (type) => {
    const labels = {
      'task': 'Task',
      'invoice': 'Invoice',
      'project': 'Project',
      'expense': 'Expense',
      'lead': 'Lead',
    };
    return labels[type] || '';
  };

  return (
    <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-6">Action Items</h2>
      
      <div className="space-y-3">
        {actions.length === 0 ? (
          <div className="text-center py-8">
            <div className="clay-shadow-sm bg-[#D4F4DD] rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-[#6BA583]" />
            </div>
            <p className="text-gray-600 font-medium">All caught up!</p>
            <p className="text-sm text-gray-500 mt-1">No urgent actions needed</p>
          </div>
        ) : (
          actions.map((action, index) => {
            const Icon = getPriorityIcon(action.priority);
            return (
              <div
                key={index}
                className="clay-button rounded-[18px] p-4 cursor-pointer group"
                style={{ backgroundColor: getPriorityColor(action.priority) }}
              >
                <div className="flex items-center gap-3">
                  <div className="clay-shadow-sm bg-white/90 rounded-[14px] p-2.5">
                    <Icon className="w-5 h-5 text-gray-700" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="font-semibold text-gray-800 text-sm">{action.title}</p>
                      {action.type && (
                        <span className="clay-shadow-sm bg-white/80 rounded-[8px] px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                          {getTypeLabel(action.type)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600">{action.description}</p>
                  </div>
                  {action.type === 'task' && action.status !== 'Completed' && onCompleteTask ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCompleteTask(action.id);
                      }}
                      className="clay-shadow-sm bg-white/90 rounded-[12px] p-2 hover:bg-[#D4F4DD] transition-colors"
                      title="Mark as completed"
                    >
                      <Check className="w-4 h-4 text-gray-700" />
                    </button>
                  ) : (
                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
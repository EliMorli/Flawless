import React from "react";
import { CheckCircle, Circle } from "lucide-react";

export default function StageWorkflow({ currentStage, onStageChange }) {
  const stages = [
    { name: 'Lead', color: '#FFE5D9' },
    { name: 'Estimate', color: '#FFF4D6' },
    { name: 'In Progress', color: '#D4E9F7' },
    { name: 'Inspection', color: '#E5DEFF' },
    { name: 'Invoiced', color: '#FFE8F0' },
    { name: 'Paid', color: '#D4F4DD' },
    { name: 'Warranty', color: '#D4E9F7' },
    { name: 'Closed', color: '#F0F0F0' }
  ];

  const currentIndex = stages.findIndex(s => s.name === currentStage);

  return (
    <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-6">Project Workflow</h3>
      
      <div className="relative">
        {/* Progress Line */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 rounded">
          <div 
            className="h-full bg-gradient-to-r from-[#6BA583] to-[#D4E9F7] rounded transition-all duration-500"
            style={{ width: `${(currentIndex / (stages.length - 1)) * 100}%` }}
          />
        </div>

        {/* Stages */}
        <div className="relative flex justify-between">
          {stages.map((stage, index) => {
            const isComplete = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isClickable = onStageChange && (index <= currentIndex + 1 && index >= currentIndex - 1);

            return (
              <button
                key={stage.name}
                onClick={() => isClickable && onStageChange?.(stage.name)}
                disabled={!isClickable}
                className={`flex flex-col items-center group ${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div 
                  className={`clay-shadow-sm rounded-full w-10 h-10 flex items-center justify-center transition-all duration-300 mb-2 ${
                    isCurrent ? 'ring-2 ring-offset-2 ring-[#6BA583]' : ''
                  }`}
                  style={{ backgroundColor: isCurrent || isComplete ? stage.color : '#F0F0F0' }}
                >
                  {isComplete ? (
                    <CheckCircle className="w-5 h-5 text-[#6BA583]" />
                  ) : isCurrent ? (
                    <div className="w-3 h-3 rounded-full bg-[#6BA583] animate-pulse" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400" />
                  )}
                </div>
                <span className={`text-xs font-semibold text-center whitespace-nowrap ${
                  isCurrent ? 'text-gray-800' : isComplete ? 'text-gray-600' : 'text-gray-400'
                }`}>
                  {stage.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 clay-inset bg-white/30 rounded-[16px] p-4">
        <p className="text-sm text-gray-600">
          Current Stage: <span className="font-semibold text-gray-800">{currentStage}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          {currentIndex < stages.length - 1 
            ? `Next: ${stages[currentIndex + 1].name}`
            : 'Project complete'}
        </p>
      </div>
    </div>
  );
}
import React from "react";
import { Zap, CheckCircle, Clock, TrendingUp } from "lucide-react";

export default function AutomationStats({ stats }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="clay-shadow bg-[#D4F4DD] rounded-[20px] p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="clay-shadow-sm bg-white/80 rounded-[12px] p-2">
            <Zap className="w-5 h-5 text-[#6BA583]" />
          </div>
          <p className="text-sm font-medium text-gray-600">Active Rules</p>
        </div>
        <p className="text-3xl font-bold text-gray-800">{stats.activeRules}</p>
      </div>

      <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="clay-shadow-sm bg-white/80 rounded-[12px] p-2">
            <CheckCircle className="w-5 h-5 text-[#5B9BC4]" />
          </div>
          <p className="text-sm font-medium text-gray-600">Actions Today</p>
        </div>
        <p className="text-3xl font-bold text-gray-800">{stats.actionsToday}</p>
      </div>

      <div className="clay-shadow bg-[#FFE8F0] rounded-[20px] p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="clay-shadow-sm bg-white/80 rounded-[12px] p-2">
            <Clock className="w-5 h-5 text-[#E06B8F]" />
          </div>
          <p className="text-sm font-medium text-gray-600">Pending</p>
        </div>
        <p className="text-3xl font-bold text-gray-800">{stats.pendingActions}</p>
      </div>

      <div className="clay-shadow bg-[#E5DEFF] rounded-[20px] p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="clay-shadow-sm bg-white/80 rounded-[12px] p-2">
            <TrendingUp className="w-5 h-5 text-[#8B7AB8]" />
          </div>
          <p className="text-sm font-medium text-gray-600">This Week</p>
        </div>
        <p className="text-3xl font-bold text-gray-800">{stats.actionsThisWeek}</p>
      </div>
    </div>
  );
}
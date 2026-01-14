import React, { useState } from "react";
import { CheckCircle, Circle, Plus, X, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function ProjectMilestones({ projectId, milestones = [], onUpdate }) {
  const [showForm, setShowForm] = useState(false);
  const [newMilestone, setNewMilestone] = useState({ name: '', targetDate: '', completed: false });

  const handleAdd = () => {
    if (!newMilestone.name || !newMilestone.targetDate) return;
    
    const updatedMilestones = [...milestones, { ...newMilestone, id: Date.now().toString() }];
    onUpdate?.(updatedMilestones);
    setNewMilestone({ name: '', targetDate: '', completed: false });
    setShowForm(false);
  };

  const handleToggle = (milestoneId) => {
    const updatedMilestones = milestones.map(m => 
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    onUpdate?.(updatedMilestones);
  };

  const handleDelete = (milestoneId) => {
    const updatedMilestones = milestones.filter(m => m.id !== milestoneId);
    onUpdate?.(updatedMilestones);
  };

  const completedCount = milestones.filter(m => m.completed).length;
  const progress = milestones.length > 0 ? (completedCount / milestones.length) * 100 : 0;

  return (
    <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">Project Milestones</h3>
          <p className="text-sm text-gray-600 mt-1">
            {completedCount} of {milestones.length} completed ({progress.toFixed(0)}%)
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="clay-button rounded-[14px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 px-4 h-9"
        >
          <Plus className="w-4 h-4 mr-1" />
          Add Milestone
        </Button>
      </div>

      {milestones.length > 0 && (
        <div className="mb-6">
          <div className="h-3 bg-white/50 rounded-full overflow-hidden clay-inset">
            <div 
              className="h-full bg-gradient-to-r from-[#6BA583] to-[#D4E9F7] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {showForm && (
        <div className="clay-inset bg-white/30 rounded-[16px] p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-gray-700">New Milestone</h4>
            <button
              onClick={() => setShowForm(false)}
              className="clay-shadow-sm bg-white/80 rounded-[10px] p-1 hover:bg-[#FFE8F0]"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>
          <div className="space-y-3">
            <Input
              placeholder="Milestone name"
              value={newMilestone.name}
              onChange={(e) => setNewMilestone({ ...newMilestone, name: e.target.value })}
              className="clay-inset rounded-[14px] border-0 bg-white/50"
            />
            <Input
              type="date"
              value={newMilestone.targetDate}
              onChange={(e) => setNewMilestone({ ...newMilestone, targetDate: e.target.value })}
              className="clay-inset rounded-[14px] border-0 bg-white/50"
            />
            <Button
              onClick={handleAdd}
              className="w-full clay-button rounded-[14px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800"
            >
              Add Milestone
            </Button>
          </div>
        </div>
      )}

      {milestones.length === 0 ? (
        <div className="text-center py-8 clay-inset bg-white/30 rounded-[16px]">
          <Circle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 text-sm">No milestones yet</p>
          <p className="text-xs text-gray-500 mt-1">Add milestones to track project progress</p>
        </div>
      ) : (
        <div className="space-y-2">
          {milestones.map((milestone) => (
            <div 
              key={milestone.id}
              className={`clay-button rounded-[14px] p-3 transition-all ${
                milestone.completed ? 'bg-[#D4F4DD]' : 'bg-white/60'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => handleToggle(milestone.id)}
                  className="mt-0.5"
                >
                  {milestone.completed ? (
                    <CheckCircle className="w-5 h-5 text-[#6BA583]" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                <div className="flex-1">
                  <p className={`font-semibold ${milestone.completed ? 'line-through text-gray-600' : 'text-gray-800'}`}>
                    {milestone.name}
                  </p>
                  {milestone.targetDate && (
                    <div className="flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3 text-gray-500" />
                      <span className="text-xs text-gray-600">
                        {format(new Date(milestone.targetDate), 'MMM d, yyyy')}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(milestone.id)}
                  className="clay-shadow-sm bg-white/80 rounded-[10px] p-1.5 hover:bg-[#FFE8F0]"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
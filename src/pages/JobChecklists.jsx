import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, CheckCircle, Circle, Trash2 } from "lucide-react";
import ChecklistForm from "../components/forms/ChecklistForm";

export default function JobChecklistsPage() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: checklists = [] } = useQuery({
    queryKey: ['checklists'],
    queryFn: () => base44.entities.JobChecklist.list('-created_date'),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  const createChecklistMutation = useMutation({
    mutationFn: (data) => base44.entities.JobChecklist.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklists'] });
      setShowForm(false);
    },
  });

  const deleteChecklistMutation = useMutation({
    mutationFn: (id) => base44.entities.JobChecklist.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklists'] });
    },
  });

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this checklist?')) {
      await deleteChecklistMutation.mutateAsync(id);
    }
  };

  const getProjectName = (projectId) => {
    return projects.find(p => p.id === projectId)?.project_name;
  };

  const getScheduleName = (scheduleId) => {
    return schedules.find(s => s.id === scheduleId)?.title;
  };

  const getProgress = (checklist) => {
    const completed = checklist.items.filter(i => i.completed).length;
    const total = checklist.items.length;
    return { completed, total, percentage: Math.round((completed / total) * 100) };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Job Checklists</h1>
            <p className="text-sm sm:text-base text-gray-600">Create and manage job checklists for field teams</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Checklist
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total Checklists</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{checklists.length}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Completed</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">
            {checklists.filter(c => c.items.every(i => i.completed)).length}
          </p>
        </div>
        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">In Progress</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            {checklists.filter(c => c.items.some(i => i.completed) && !c.items.every(i => i.completed)).length}
          </p>
        </div>
        <div className="clay-shadow bg-[#FFF4D6] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Not Started</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            {checklists.filter(c => c.items.every(i => !i.completed)).length}
          </p>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <ChecklistForm
          projects={projects}
          schedules={schedules}
          onSubmit={(data) => createChecklistMutation.mutate(data)}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Checklists List */}
      <div className="grid gap-4">
        {checklists.length === 0 ? (
          <div className="clay-shadow bg-white/60 rounded-[20px] p-12 text-center">
            <CheckCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-semibold">No checklists created</p>
            <p className="text-sm text-gray-500 mt-1">Create your first job checklist</p>
          </div>
        ) : (
          checklists.map((checklist) => {
            const progress = getProgress(checklist);
            const isComplete = progress.completed === progress.total;
            
            return (
              <div
                key={checklist.id}
                className={`clay-shadow rounded-[20px] p-6 ${
                  isComplete ? 'bg-[#D4F4DD]' : 'bg-white/60'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{checklist.title}</h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {checklist.project_id && (
                        <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-3 py-1 text-xs font-semibold text-gray-700">
                          Project: {getProjectName(checklist.project_id)}
                        </span>
                      )}
                      {checklist.schedule_id && (
                        <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-3 py-1 text-xs font-semibold text-gray-700">
                          Job: {getScheduleName(checklist.schedule_id)}
                        </span>
                      )}
                      {checklist.created_for_technician && (
                        <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-3 py-1 text-xs font-semibold text-gray-700">
                          For: {checklist.created_for_technician}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 clay-inset bg-white/30 rounded-full h-3 overflow-hidden">
                        <div
                          className="h-full bg-[#6BA583] transition-all duration-300"
                          style={{ width: `${progress.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                        {progress.completed}/{progress.total} ({progress.percentage}%)
                      </span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDelete(checklist.id)}
                    className="clay-button rounded-[12px] border-0 bg-[#FFE8F0] hover:bg-[#EED8E0] p-2 ml-4"
                  >
                    <Trash2 className="w-5 h-5 text-gray-700" />
                  </Button>
                </div>

                <div className="space-y-2">
                  {checklist.items.map((item, index) => (
                    <div
                      key={item.id}
                      className={`clay-button rounded-[14px] p-3 flex items-start gap-3 ${
                        item.completed ? 'bg-white/60' : 'bg-white/40'
                      }`}
                    >
                      <div className={`clay-shadow-sm rounded-[8px] w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        item.completed ? 'bg-[#6BA583]' : 'bg-white/80'
                      }`}>
                        {item.completed ? (
                          <CheckCircle className="w-4 h-4 text-white" />
                        ) : (
                          <Circle className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${
                          item.completed ? 'line-through text-gray-600' : 'text-gray-800'
                        }`}>
                          {index + 1}. {item.description}
                        </p>
                        {item.completed && item.completed_by && (
                          <p className="text-xs text-gray-600 mt-1">
                            ✓ Completed by {item.completed_by}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
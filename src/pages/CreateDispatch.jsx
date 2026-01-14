import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Truck, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function CreateDispatchPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedScheduleId, setSelectedScheduleId] = useState("");
  const [selectedTechnicianEmail, setSelectedTechnicianEmail] = useState("");

  const { data: scheduleEvents = [] } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => base44.entities.Schedule.list('-start_datetime'),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
  });

  const { data: dispatches = [] } = useQuery({
    queryKey: ['dispatches'],
    queryFn: () => base44.entities.Dispatch.list(),
    initialData: [],
  });

  const createDispatchMutation = useMutation({
    mutationFn: (data) => base44.entities.Dispatch.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      navigate(createPageUrl('Dispatching'));
    },
  });

  const availableSchedules = scheduleEvents.filter(schedule => {
    const hasDispatch = dispatches.some(d => d.schedule_id === schedule.id);
    return !hasDispatch && ['Active Job', 'Inspection', 'Maintenance'].includes(schedule.event_type);
  });

  const technicians = users.filter(u => u.role === 'user');

  const handleSubmit = () => {
    if (!selectedScheduleId || !selectedTechnicianEmail) {
      alert('Please select both a job and a technician');
      return;
    }

    const selectedSchedule = scheduleEvents.find(s => s.id === selectedScheduleId);

    createDispatchMutation.mutate({
      schedule_id: selectedScheduleId,
      project_id: selectedSchedule?.project_id || "",
      technician_email: selectedTechnicianEmail,
      dispatch_status: "Assigned",
      assigned_time: new Date().toISOString()
    });
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.project_name || 'Unknown Project';
  };

  return (
    <div className="space-y-6">
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Create Dispatch</h1>
        <p className="text-sm sm:text-base text-gray-600">Assign a technician to a scheduled job</p>
      </div>

      <div className="clay-shadow bg-white/60 rounded-[24px] p-6 space-y-6">
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Select Job</label>
          <Select value={selectedScheduleId} onValueChange={setSelectedScheduleId}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Choose a scheduled job" />
            </SelectTrigger>
            <SelectContent>
              {availableSchedules.length === 0 ? (
                <div className="p-4 text-sm text-gray-600">
                  No available jobs to dispatch
                </div>
              ) : (
                availableSchedules.map(schedule => (
                  <SelectItem key={schedule.id} value={schedule.id}>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {schedule.title} - {format(new Date(schedule.start_datetime), 'MMM d, h:mm a')}
                        {schedule.project_id && ` (${getProjectName(schedule.project_id)})`}
                      </span>
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Assign Technician</label>
          <Select value={selectedTechnicianEmail} onValueChange={setSelectedTechnicianEmail}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Choose a technician" />
            </SelectTrigger>
            <SelectContent>
              {technicians.length === 0 ? (
                <div className="p-4 text-sm text-gray-600">
                  No technicians available
                </div>
              ) : (
                technicians.map(tech => (
                  <SelectItem key={tech.email} value={tech.email}>
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4" />
                      <span>{tech.full_name || tech.email}</span>
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        {selectedScheduleId && (
          <div className="clay-inset bg-[#D4E9F7] rounded-[16px] p-4">
            <p className="text-sm font-semibold text-gray-700 mb-2">Selected Job Details</p>
            {(() => {
              const schedule = scheduleEvents.find(s => s.id === selectedScheduleId);
              return (
                <div className="space-y-1 text-sm text-gray-700">
                  <p><strong>Title:</strong> {schedule?.title}</p>
                  <p><strong>Type:</strong> {schedule?.event_type}</p>
                  <p><strong>Time:</strong> {schedule?.start_datetime && format(new Date(schedule.start_datetime), 'MMM d, yyyy h:mm a')}</p>
                  {schedule?.location && <p><strong>Location:</strong> {schedule.location}</p>}
                  {schedule?.description && <p><strong>Details:</strong> {schedule.description}</p>}
                </div>
              );
            })()}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button
            onClick={() => navigate(createPageUrl('Dispatching'))}
            variant="outline"
            className="clay-button rounded-[16px] border-0 bg-white/60"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createDispatchMutation.isPending || !selectedScheduleId || !selectedTechnicianEmail}
            className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold"
          >
            {createDispatchMutation.isPending ? 'Creating...' : 'Create Dispatch'}
          </Button>
        </div>
      </div>
    </div>
  );
}
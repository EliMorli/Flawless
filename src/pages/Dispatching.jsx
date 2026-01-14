import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Navigation,
  Phone,
  User,
  Plus
} from "lucide-react";
import { format, differenceInMinutes } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function DispatchingPage() {
  const [filterStatus, setFilterStatus] = useState('active');
  const queryClient = useQueryClient();

  const { data: dispatches = [] } = useQuery({
    queryKey: ['dispatches'],
    queryFn: () => base44.entities.Dispatch.list('-assigned_time'),
    initialData: [],
  });

  const { data: scheduleEvents = [] } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const updateDispatchMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Dispatch.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
    },
  });

  const getScheduleEvent = (scheduleId) => {
    return scheduleEvents.find(s => s.id === scheduleId);
  };

  const getProject = (projectId) => {
    return projects.find(p => p.id === projectId);
  };

  const filteredDispatches = dispatches.filter(dispatch => {
    if (filterStatus === 'active') {
      return ['Assigned', 'Acknowledged', 'On Route', 'On Site'].includes(dispatch.dispatch_status);
    }
    if (filterStatus === 'completed') {
      return dispatch.dispatch_status === 'Complete';
    }
    return true;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Assigned': return '#FFF4D6';
      case 'Acknowledged': return '#FFE5D9';
      case 'On Route': return '#D4E9F7';
      case 'On Site': return '#E5DEFF';
      case 'Complete': return '#D4F4DD';
      case 'Cancelled': return '#FFE8F0';
      default: return '#F0F0F0';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Assigned': return Clock;
      case 'Acknowledged': return CheckCircle;
      case 'On Route': return Truck;
      case 'On Site': return MapPin;
      case 'Complete': return CheckCircle;
      case 'Cancelled': return AlertCircle;
      default: return Clock;
    }
  };

  const calculateDuration = (dispatch) => {
    if (dispatch.arrival_time && dispatch.completion_time) {
      const minutes = differenceInMinutes(
        new Date(dispatch.completion_time),
        new Date(dispatch.arrival_time)
      );
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}m`;
    }
    if (dispatch.arrival_time) {
      const minutes = differenceInMinutes(
        new Date(),
        new Date(dispatch.arrival_time)
      );
      if (minutes < 0) return 'N/A';
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}m (ongoing)`;
    }
    if (dispatch.total_hours) {
      const hours = Math.floor(dispatch.total_hours);
      const mins = Math.round((dispatch.total_hours - hours) * 60);
      return `${hours}h ${mins}m`;
    }
    return 'N/A';
  };

  const activeDispatches = dispatches.filter(d => 
    ['Assigned', 'Acknowledged', 'On Route', 'On Site'].includes(d.dispatch_status)
  ).length;

  const onSiteDispatches = dispatches.filter(d => d.dispatch_status === 'On Site').length;
  const completedToday = dispatches.filter(d => {
    if (d.dispatch_status !== 'Complete' || !d.completion_time) return false;
    const today = new Date().toDateString();
    return new Date(d.completion_time).toDateString() === today;
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Dispatch Center</h1>
            <p className="text-sm sm:text-base text-gray-600">Real-time technician tracking and job management</p>
          </div>
          <Link to={createPageUrl('CreateDispatch')}>
            <Button className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12">
              <Plus className="w-5 h-5 mr-2" />
              New Dispatch
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Active Dispatches</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{activeDispatches}</p>
        </div>
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">On Site Now</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{onSiteDispatches}</p>
        </div>
        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">En Route</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            {dispatches.filter(d => d.dispatch_status === 'On Route').length}
          </p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Completed Today</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">{completedToday}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {['active', 'completed', 'all'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap ${
              filterStatus === status ? 'bg-[#E5DEFF]' : 'bg-white/60'
            }`}
          >
            {status === 'active' ? 'Active' : status === 'completed' ? 'Completed' : 'All'}
          </button>
        ))}
      </div>

      {/* Dispatch List */}
      <div className="grid gap-4">
        {filteredDispatches.length === 0 ? (
          <div className="clay-shadow bg-white/60 rounded-[20px] p-12 text-center">
            <Truck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-semibold">No dispatches found</p>
            <p className="text-sm text-gray-500 mt-1">Active jobs will appear here</p>
          </div>
        ) : (
          filteredDispatches.map((dispatch) => {
            const StatusIcon = getStatusIcon(dispatch.dispatch_status);
            const scheduleEvent = getScheduleEvent(dispatch.schedule_id);
            const project = getProject(dispatch.project_id);
            
            return (
              <div
                key={dispatch.id}
                className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300"
                style={{ backgroundColor: getStatusColor(dispatch.dispatch_status) }}
              >
                <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
                  <div className="flex-1 w-full lg:w-auto">
                    <div className="flex items-start gap-2 sm:gap-3 mb-3">
                      <div className="clay-shadow-sm bg-white/80 rounded-[12px] sm:rounded-[14px] p-2 sm:p-2.5 flex-shrink-0">
                        <StatusIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base sm:text-lg font-bold text-gray-800 break-words">
                          {project?.project_name || scheduleEvent?.title || 'Job'}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className={`clay-shadow-sm rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold ${
                            dispatch.dispatch_status === 'Complete' ? 'bg-[#6BA583] text-white' :
                            dispatch.dispatch_status === 'On Site' ? 'bg-[#5B9BD5] text-white' :
                            'bg-white/80 text-gray-700'
                          }`}>
                            {dispatch.dispatch_status}
                          </span>
                          {scheduleEvent?.event_type && (
                            <span className="clay-shadow-sm bg-white/80 rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold text-gray-700">
                              {scheduleEvent.event_type}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="clay-inset bg-white/30 rounded-[16px] p-3 sm:p-4 mb-3">
                      <div className="flex flex-col sm:grid sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-1">Technician</p>
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-600 flex-shrink-0" />
                            <p className="text-xs sm:text-sm font-semibold text-gray-800 break-all">
                              {dispatch.technician_email}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-600 mb-1">Duration</p>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-600 flex-shrink-0" />
                            <p className="text-xs sm:text-sm font-semibold text-gray-800">
                              {calculateDuration(dispatch)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {scheduleEvent?.location && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-gray-600 mb-1">Location</p>
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                            <p className="text-xs sm:text-sm text-gray-700 break-words">{scheduleEvent.location}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Timeline */}
                    <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-[10px] sm:text-xs text-gray-600">
                      {dispatch.assigned_time && (
                        <span>Assigned: {format(new Date(dispatch.assigned_time), 'h:mm a')}</span>
                      )}
                      {dispatch.acknowledged_time && (
                        <>
                          <span>•</span>
                          <span>Ack: {format(new Date(dispatch.acknowledged_time), 'h:mm a')}</span>
                        </>
                      )}
                      {dispatch.en_route_time && (
                        <>
                          <span>•</span>
                          <span>En Route: {format(new Date(dispatch.en_route_time), 'h:mm a')}</span>
                        </>
                      )}
                      {dispatch.arrival_time && (
                        <>
                          <span>•</span>
                          <span>Arrived: {format(new Date(dispatch.arrival_time), 'h:mm a')}</span>
                        </>
                      )}
                      {dispatch.completion_time && (
                        <>
                          <span>•</span>
                          <span>Done: {format(new Date(dispatch.completion_time), 'h:mm a')}</span>
                        </>
                      )}
                    </div>

                    {dispatch.notes && (
                      <p className="text-[10px] sm:text-xs text-gray-600 mt-3 italic break-words">
                        Note: {dispatch.notes}
                      </p>
                    )}
                    </div>

                    <div className="flex flex-row lg:flex-col gap-2 w-full lg:w-auto justify-end lg:ml-6">
                    {dispatch.gps_latitude && dispatch.gps_longitude && (
                      <a
                        href={`https://www.google.com/maps?q=${dispatch.gps_latitude},${dispatch.gps_longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#D4E9F7] transition-colors"
                        title="View on map"
                      >
                        <Navigation className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                      </a>
                    )}
                    <a
                      href={`tel:${dispatch.technician_email}`}
                      className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#D4F4DD] transition-colors"
                      title="Call technician"
                    >
                      <Phone className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
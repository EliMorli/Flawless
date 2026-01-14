import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  MapPin,
  User,
  Clock,
  List,
  Grid
} from "lucide-react";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, isSameDay, parseISO, startOfDay, endOfDay } from "date-fns";
import ScheduleForm from "../components/forms/ScheduleForm";

export default function SchedulePage() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [viewMode, setViewMode] = useState('week'); // week or list
  const queryClient = useQueryClient();

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 0 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const { data: dispatches = [] } = useQuery({
    queryKey: ['dispatches'],
    queryFn: () => base44.entities.Dispatch.list(),
    initialData: [],
  });

  const { data: scheduleEvents = [], isLoading } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => base44.entities.Schedule.list('-start_datetime'),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: [],
  });

  const createEventMutation = useMutation({
    mutationFn: (eventData) => base44.entities.Schedule.create(eventData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
      setShowForm(false);
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Schedule.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
      setShowForm(false);
      setEditingEvent(null);
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id) => base44.entities.Schedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });

  const handleEdit = (event) => {
    setEditingEvent(event);
    setShowForm(true);
  };

  const handleDelete = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      await deleteEventMutation.mutateAsync(eventId);
    }
  };

  const handleSubmit = (data) => {
    if (editingEvent) {
      updateEventMutation.mutate({ id: editingEvent.id, data });
    } else {
      createEventMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEvent(null);
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.project_name;
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.client_type === 'Company' ? client.company_name : client?.contact_name;
  };

  const getEventColor = (eventType) => {
    switch (eventType) {
      case 'Estimate': return '#FFE5D9';
      case 'Active Job': return '#D4E9F7';
      case 'Inspection': return '#E5DEFF';
      case 'Follow-up': return '#FFF4D6';
      case 'Maintenance': return '#D4F4DD';
      case 'Meeting': return '#FFE8F0';
      default: return '#F0F0F0';
    }
  };

  const getEventsForDay = (day) => {
    const schedEvents = scheduleEvents.filter(event => {
      const eventDate = parseISO(event.start_datetime);
      return isSameDay(eventDate, day);
    });

    // Add dispatch events
    const dispatchEventsForDay = dispatches
      .filter(d => d.schedule_id)
      .map(d => {
        const schedule = scheduleEvents.find(s => s.id === d.schedule_id);
        if (!schedule || !isSameDay(parseISO(schedule.start_datetime), day)) return null;
        return {
          ...schedule,
          _dispatchStatus: d.dispatch_status,
          _isDispatch: true
        };
      })
      .filter(Boolean);

    // Combine and deduplicate
    const allEvents = [...schedEvents];
    dispatchEventsForDay.forEach(dispEvent => {
      const existingIndex = allEvents.findIndex(e => e.id === dispEvent.id);
      if (existingIndex >= 0) {
        allEvents[existingIndex] = dispEvent;
      } else {
        allEvents.push(dispEvent);
      }
    });

    return allEvents.sort((a, b) => new Date(a.start_datetime) - new Date(b.start_datetime));
  };

  const todayEvents = scheduleEvents.filter(event => {
    const eventDate = parseISO(event.start_datetime);
    const today = new Date();
    return isSameDay(eventDate, today);
  });

  const upcomingEvents = scheduleEvents.filter(event => {
    const eventDate = parseISO(event.start_datetime);
    const today = startOfDay(new Date());
    return eventDate > today;
  }).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Schedule</h1>
            <p className="text-sm sm:text-base text-gray-600">Manage jobs, estimates, and team calendar</p>
          </div>
          <Button
            onClick={() => {
              setEditingEvent(null);
              setShowForm(true);
            }}
            className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto"
          >
            <Plus className="w-5 h-5 mr-2" />
            Schedule Event
          </Button>
        </div>

        {/* View Toggle & Navigation */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('week')}
              className={`clay-button rounded-[14px] px-4 py-2 text-xs sm:text-sm font-semibold flex-1 sm:flex-none ${
                viewMode === 'week' ? 'bg-[#E5DEFF]' : 'bg-white/60'
              }`}
            >
              <Grid className="w-4 h-4 mr-2 inline" />
              Week
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`clay-button rounded-[14px] px-4 py-2 text-xs sm:text-sm font-semibold flex-1 sm:flex-none ${
                viewMode === 'list' ? 'bg-[#E5DEFF]' : 'bg-white/60'
              }`}
            >
              <List className="w-4 h-4 mr-2 inline" />
              List
            </button>
          </div>

          {viewMode === 'week' && (
            <div className="flex items-center gap-2 sm:gap-3 justify-center">
              <Button
                onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
                className="clay-button rounded-[14px] border-0 bg-white/60 hover:bg-white/80 p-2"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <div className="text-sm sm:text-lg font-semibold text-gray-800 min-w-[140px] sm:min-w-[200px] text-center">
                {format(weekStart, 'MMM d')} - {format(weekEnd, 'MMM d, yyyy')}
              </div>
              <Button
                onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
                className="clay-button rounded-[14px] border-0 bg-white/60 hover:bg-white/80 p-2"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <Button
                onClick={() => setCurrentWeek(new Date())}
                className="clay-button rounded-[14px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 text-xs sm:text-sm px-3 sm:px-4"
              >
                Today
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Today's Events</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{todayEvents.length}</p>
        </div>
        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Estimates</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            {scheduleEvents.filter(e => e.event_type === 'Estimate').length}
          </p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Active Jobs</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            {scheduleEvents.filter(e => e.event_type === 'Active Job' && e.status !== 'Completed').length}
          </p>
        </div>
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Inspections</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            {scheduleEvents.filter(e => e.event_type === 'Inspection').length}
          </p>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <ScheduleForm
          initialData={editingEvent}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-4 sm:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2 sm:gap-3">
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              const dayEvents = getEventsForDay(day);
              
              return (
                <div
                  key={day.toISOString()}
                  className={`clay-inset bg-white/30 rounded-[14px] sm:rounded-[16px] p-2 sm:p-3 min-h-[150px] sm:min-h-[200px] ${
                    isToday ? 'ring-2 ring-[#6BA583]' : ''
                  }`}
                >
                  <div className="text-center mb-2 sm:mb-3">
                    <p className="text-[10px] sm:text-xs font-medium text-gray-600">
                      {format(day, 'EEE')}
                    </p>
                    <p className={`text-xl sm:text-2xl font-bold ${
                      isToday ? 'text-[#6BA583]' : 'text-gray-800'
                    }`}>
                      {format(day, 'd')}
                    </p>
                  </div>

                  <div className="space-y-1 sm:space-y-2">
                    {dayEvents.map((event) => (
                      <button
                        key={event.id}
                        onClick={() => handleEdit(event)}
                        className="w-full clay-button rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2 text-left"
                        style={{ backgroundColor: getEventColor(event.event_type) }}
                      >
                        <p className="text-[10px] sm:text-xs font-semibold text-gray-800 truncate">
                          {format(parseISO(event.start_datetime), 'h:mm a')}
                        </p>
                        <p className="text-[10px] sm:text-xs text-gray-700 truncate mt-0.5 sm:mt-1">
                          {event.title}
                        </p>
                        {event._isDispatch && event._dispatchStatus && (
                          <p className="text-[8px] sm:text-[10px] font-semibold text-gray-800 truncate mt-0.5 sm:mt-1">
                            {event._dispatchStatus}
                          </p>
                        )}
                        {event.assigned_to && !event._isDispatch && (
                          <p className="text-[8px] sm:text-[10px] text-gray-600 truncate mt-0.5 sm:mt-1 hidden sm:block">
                            {event.assigned_to}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Today */}
          <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">Today's Schedule</h2>
            {todayEvents.length === 0 ? (
              <p className="text-sm sm:text-base text-gray-600 text-center py-8">No events scheduled today</p>
            ) : (
              <div className="space-y-3">
                {todayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="clay-button rounded-[14px] sm:rounded-[16px] p-3 sm:p-4 cursor-pointer"
                    style={{ backgroundColor: getEventColor(event.event_type) }}
                    onClick={() => handleEdit(event)}
                  >
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">{event.title}</p>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">
                          {format(parseISO(event.start_datetime), 'h:mm a')} - {format(parseISO(event.end_datetime), 'h:mm a')}
                        </p>
                      </div>
                      <span className="clay-shadow-sm bg-white/80 rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold text-gray-700 whitespace-nowrap">
                        {event.event_type}
                      </span>
                    </div>
                    {event.assigned_to && (
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mt-2">
                        <User className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="break-all">{event.assigned_to}</span>
                      </div>
                    )}
                    {event.location && (
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mt-1">
                        <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="break-words">{event.location}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming */}
          <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">Upcoming Events</h2>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm sm:text-base text-gray-600 text-center py-8">No upcoming events</p>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="clay-button rounded-[14px] sm:rounded-[16px] p-3 sm:p-4 cursor-pointer"
                    style={{ backgroundColor: getEventColor(event.event_type) }}
                    onClick={() => handleEdit(event)}
                  >
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">{event.title}</p>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">
                          {format(parseISO(event.start_datetime), 'MMM d, h:mm a')}
                        </p>
                      </div>
                      <span className="clay-shadow-sm bg-white/80 rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold text-gray-700 whitespace-nowrap">
                        {event.event_type}
                      </span>
                    </div>
                    {event.assigned_to && (
                      <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mt-2">
                        <User className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="break-all">{event.assigned_to}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { 
  Navigation, 
  CheckCircle, 
  MapPin, 
  Clock,
  Truck,
  CloudOff,
  Camera,
  Upload,
  Timer,
  Play,
  Pause,
  X
} from "lucide-react";
import { format, differenceInMinutes } from "date-fns";

export default function TechnicianViewPage() {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [selectedDispatch, setSelectedDispatch] = useState(null);
  const [notes, setNotes] = useState('');
  const [offlineMode, setOfflineMode] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photos, setPhotos] = useState({});
  const [timeTracking, setTimeTracking] = useState({});
  const queryClient = useQueryClient();

  // Get current user
  const [currentUser, setCurrentUser] = React.useState(null);

  React.useEffect(() => {
    base44.auth.me().then(user => setCurrentUser(user)).catch(() => setCurrentUser(null));
  }, []);

  const technicianEmail = currentUser?.email || null;

  const { data: myDispatches = [], isLoading } = useQuery({
    queryKey: ['myDispatches', technicianEmail],
    queryFn: async () => {
      if (!technicianEmail) return [];
      const allDispatches = await base44.entities.Dispatch.list('-assigned_time');
      const filtered = allDispatches.filter(d => 
        d.technician_email === technicianEmail && 
        ['Assigned', 'Acknowledged', 'On Route', 'On Site'].includes(d.dispatch_status)
      );
      return filtered;
    },
    initialData: [],
    refetchInterval: 5000,
    staleTime: 30000,
    enabled: !!technicianEmail,
  });

  const { data: scheduleEvents = [] } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
    staleTime: 60000,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
    staleTime: 60000,
  });

  const { data: checklists = [] } = useQuery({
    queryKey: ['checklists'],
    queryFn: () => base44.entities.JobChecklist.list(),
    initialData: [],
    staleTime: 60000,
  });

  const updateDispatchMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return await base44.entities.Dispatch.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myDispatches'] });
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
    },
    onError: (error) => {
      console.error('Failed to update dispatch:', error);
      alert('Failed to update status. Please try again.');
    },
  });

  const updateChecklistMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      return await base44.entities.JobChecklist.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checklists'] });
    },
  });

  const createPayrollMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.Payroll.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrolls'] });
    },
  });

  useEffect(() => {
    // Get GPS location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          console.log('GPS not available:', error);
        }
      );
    }

    // Monitor online/offline status
    const handleOnline = () => setOfflineMode(false);
    const handleOffline = () => setOfflineMode(true);

    // Set initial offline status
    setOfflineMode(!navigator.onLine);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleStatusUpdate = async (dispatch, newStatus) => {
    const updateData = {
      dispatch_status: newStatus,
      ...(currentLocation && {
        gps_latitude: currentLocation.latitude,
        gps_longitude: currentLocation.longitude
      })
    };

    if (newStatus === 'Acknowledged') {
      updateData.acknowledged_time = new Date().toISOString();
    } else if (newStatus === 'On Route') {
      updateData.en_route_time = new Date().toISOString();
    } else if (newStatus === 'On Site') {
      updateData.arrival_time = new Date().toISOString();
      // Start time tracking
      setTimeTracking(prev => ({
        ...prev,
        [dispatch.id]: { startTime: new Date().toISOString(), isPaused: false, pausedTime: 0 }
      }));
    } else if (newStatus === 'Complete') {
      updateData.completion_time = new Date().toISOString();
      if (notes) {
        updateData.notes = notes;
      }
      // Add photos if any
      if (photos[dispatch.id] && photos[dispatch.id].length > 0) {
        updateData.photos = photos[dispatch.id];
      }
      // Calculate total hours and create payroll entry
      const tracking = timeTracking[dispatch.id];
      if (tracking?.startTime) {
        const totalMinutes = differenceInMinutes(new Date(), new Date(tracking.startTime)) - (tracking.pausedTime || 0);
        const totalHours = parseFloat((totalMinutes / 60).toFixed(2));
        updateData.total_hours = totalHours;

        // Auto-create payroll entry from time tracking
        if (totalHours > 0 && technicianEmail) {
          const scheduleEvent = getScheduleEvent(dispatch.schedule_id);
          const startDate = scheduleEvent?.start_datetime ? new Date(scheduleEvent.start_datetime) : new Date();
          const weekStart = new Date(startDate);
          weekStart.setDate(weekStart.getDate() - weekStart.getDay());
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekEnd.getDate() + 6);

          createPayrollMutation.mutate({
            week_start: weekStart.toISOString().split('T')[0],
            week_end: weekEnd.toISOString().split('T')[0],
            employee_email: technicianEmail,
            hours: totalHours,
            rate: 0,
            gross_pay: 0,
            paid: false,
            notes: `Auto-generated from dispatch: ${getProject(dispatch.project_id)?.project_name || 'Job'}`
          });
        }
      }
    }

    await updateDispatchMutation.mutateAsync({ id: dispatch.id, data: updateData });
    setSelectedDispatch(null);
    setNotes('');
    setPhotos(prev => ({ ...prev, [dispatch.id]: [] }));
    setTimeTracking(prev => ({ ...prev, [dispatch.id]: null }));
  };

  const handlePhotoUpload = async (dispatchId, file) => {
    if (!file) return;
    
    setUploadingPhoto(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      if (result.file_url) {
        setPhotos(prev => ({
          ...prev,
          [dispatchId]: [...(prev[dispatchId] || []), result.file_url]
        }));
      }
    } catch (error) {
      console.error('Photo upload failed:', error);
      alert('Failed to upload photo. Please try again.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removePhoto = (dispatchId, photoUrl) => {
    setPhotos(prev => ({
      ...prev,
      [dispatchId]: prev[dispatchId].filter(url => url !== photoUrl)
    }));
  };

  const toggleTimer = (dispatchId) => {
    setTimeTracking(prev => {
      const current = prev[dispatchId];
      if (!current) return prev;
      
      if (current.isPaused) {
        // Resume
        return {
          ...prev,
          [dispatchId]: {
            ...current,
            isPaused: false,
            lastResumeTime: new Date().toISOString()
          }
        };
      } else {
        // Pause
        const pauseTime = differenceInMinutes(new Date(), new Date(current.lastResumeTime || current.startTime));
        return {
          ...prev,
          [dispatchId]: {
            ...current,
            isPaused: true,
            pausedTime: (current.pausedTime || 0) + pauseTime
          }
        };
      }
    });
  };

  const getElapsedTime = (dispatchId) => {
    const tracking = timeTracking[dispatchId];
    if (!tracking?.startTime) return 0;
    
    const elapsed = differenceInMinutes(new Date(), new Date(tracking.startTime));
    return elapsed - (tracking.pausedTime || 0);
  };

  const getScheduleEvent = (scheduleId) => {
    return scheduleEvents.find(s => s.id === scheduleId);
  };

  const getProject = (projectId) => {
    return projects.find(p => p.id === projectId);
  };

  const getChecklist = (scheduleId) => {
    return checklists.find(c => c.schedule_id === scheduleId);
  };

  const toggleChecklistItem = async (checklist, itemId) => {
    const updatedItems = checklist.items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          completed: !item.completed,
          completed_by: !item.completed ? technicianEmail : null,
          completed_at: !item.completed ? new Date().toISOString() : null
        };
      }
      return item;
    });

    await updateChecklistMutation.mutateAsync({
      id: checklist.id,
      data: { ...checklist, items: updatedItems }
    });
  };

  const getNextAction = (dispatch) => {
    switch (dispatch.dispatch_status) {
      case 'Assigned':
        return { label: 'Acknowledge', nextStatus: 'Acknowledged', color: '#FFE5D9' };
      case 'Acknowledged':
        return { label: 'Start Driving', nextStatus: 'On Route', color: '#D4E9F7' };
      case 'On Route':
        return { label: 'Arrive On Site', nextStatus: 'On Site', color: '#E5DEFF' };
      case 'On Site':
        return { label: 'Complete Job', nextStatus: 'Complete', color: '#D4F4DD' };
      default:
        return null;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Assigned': return Clock;
      case 'Acknowledged': return CheckCircle;
      case 'On Route': return Truck;
      case 'On Site': return MapPin;
      default: return Clock;
    }
  };

  if (isLoading && myDispatches.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAF8FF] via-[#F9FAFB] to-[#F0F9FF] p-4 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8FF] via-[#F9FAFB] to-[#F0F9FF] p-4 pb-24">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[24px] p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">My Jobs</h1>
            <p className="text-gray-600">Technician: {technicianEmail || 'Loading...'}</p>
            {currentLocation && (
              <p className="text-xs text-gray-500 mt-2">
                📍 GPS: {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
              </p>
            )}
          </div>
          
          {/* Offline Badge */}
          {offlineMode && (
            <div className="clay-shadow-sm bg-[#FFE5D9] rounded-[14px] px-3 py-2 flex items-center gap-2">
              <CloudOff className="w-4 h-4 text-gray-700" />
              <span className="text-sm font-semibold text-gray-700">Offline Mode</span>
            </div>
          )}
        </div>
      </div>

      {/* Active Jobs */}
      <div className="space-y-4">
        {myDispatches.length === 0 ? (
          <div className="clay-shadow bg-white/60 rounded-[20px] p-12 text-center">
            <CheckCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-semibold">No active jobs</p>
            <p className="text-sm text-gray-500 mt-1">You're all caught up!</p>
          </div>
        ) : (
          myDispatches.map((dispatch) => {
            const scheduleEvent = getScheduleEvent(dispatch.schedule_id);
            const project = getProject(dispatch.project_id);
            const nextAction = getNextAction(dispatch);
            const StatusIcon = getStatusIcon(dispatch.dispatch_status);
            
            return (
              <div
                key={dispatch.id}
                className="clay-shadow bg-white/60 rounded-[20px] p-6"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div 
                    className="clay-shadow-sm rounded-[14px] p-3"
                    style={{ backgroundColor: nextAction?.color || '#F0F0F0' }}
                  >
                    <StatusIcon className="w-6 h-6 text-gray-700" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-1">
                      {project?.project_name || scheduleEvent?.title || 'Job'}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      Status: <span className="font-semibold">{dispatch.dispatch_status}</span>
                    </p>
                    {scheduleEvent?.start_datetime && (
                      <p className="text-sm text-gray-600">
                        <Clock className="w-4 h-4 inline mr-1" />
                        {format(new Date(scheduleEvent.start_datetime), 'MMM d, h:mm a')}
                      </p>
                    )}
                  </div>
                </div>

                {/* Location */}
                {scheduleEvent?.location && (
                  <div className="clay-inset bg-white/30 rounded-[16px] p-4 mb-4">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-gray-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800 mb-2">
                          {scheduleEvent.location}
                        </p>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(scheduleEvent.location)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 clay-button rounded-[12px] px-3 py-2 text-sm bg-[#D4E9F7] hover:bg-[#C4D9E7]"
                        >
                          <Navigation className="w-4 h-4" />
                          Open in Maps
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {/* Description */}
                {scheduleEvent?.description && (
                  <div className="clay-inset bg-white/30 rounded-[16px] p-4 mb-4">
                    <p className="text-xs font-medium text-gray-600 mb-1">Job Details</p>
                    <p className="text-sm text-gray-700">{scheduleEvent.description}</p>
                  </div>
                )}

                {/* Job Checklist */}
                {(() => {
                  const checklist = getChecklist(dispatch.schedule_id);
                  if (!checklist) return null;
                  
                  const completedCount = checklist.items.filter(i => i.completed).length;
                  
                  return (
                    <div className="clay-inset bg-white/30 rounded-[16px] p-4 mb-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-medium text-gray-600">Job Checklist</p>
                        <span className="text-xs font-semibold text-gray-700">
                          {completedCount}/{checklist.items.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {checklist.items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => toggleChecklistItem(checklist, item.id)}
                            className={`w-full clay-button rounded-[12px] p-3 text-left flex items-start gap-3 ${
                              item.completed ? 'bg-[#D4F4DD]' : 'bg-white/60'
                            }`}
                            disabled={updateChecklistMutation.isPending}
                          >
                            <div className={`clay-shadow-sm rounded-[8px] w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              item.completed ? 'bg-[#6BA583]' : 'bg-white/80'
                            }`}>
                              {item.completed && (
                                <CheckCircle className="w-4 h-4 text-white" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className={`text-sm font-medium ${
                                item.completed ? 'line-through text-gray-600' : 'text-gray-800'
                              }`}>
                                {item.description}
                              </p>
                              {item.completed && item.completed_at && (
                                <p className="text-xs text-gray-600 mt-1">
                                  ✓ {format(new Date(item.completed_at), 'h:mm a')}
                                </p>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Time Tracking */}
                {dispatch.dispatch_status === 'On Site' && timeTracking[dispatch.id] && (
                  <div className="clay-shadow-sm bg-[#D4F4DD] rounded-[16px] p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Timer className="w-5 h-5 text-gray-700" />
                        <div>
                          <p className="text-xs font-medium text-gray-600">Time on Site</p>
                          <p className="text-2xl font-bold text-gray-800">
                            {Math.floor(getElapsedTime(dispatch.id) / 60)}h {getElapsedTime(dispatch.id) % 60}m
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => toggleTimer(dispatch.id)}
                        className="clay-button rounded-[12px] border-0 bg-white/80 hover:bg-white px-4 h-10"
                      >
                        {timeTracking[dispatch.id]?.isPaused ? (
                          <>
                            <Play className="w-4 h-4 mr-2" />
                            Resume
                          </>
                        ) : (
                          <>
                            <Pause className="w-4 h-4 mr-2" />
                            Pause
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Photo Upload */}
                {dispatch.dispatch_status === 'On Site' && (
                  <div className="clay-inset bg-white/30 rounded-[16px] p-4 mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Camera className="w-5 h-5 text-gray-600" />
                        <p className="text-sm font-semibold text-gray-700">
                          Job Photos ({(photos[dispatch.id] || []).length})
                        </p>
                      </div>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) handlePhotoUpload(dispatch.id, file);
                            e.target.value = '';
                          }}
                          className="hidden"
                          disabled={uploadingPhoto}
                        />
                        <div className="clay-button rounded-[12px] px-3 py-2 text-sm bg-[#D4E9F7] hover:bg-[#C4D9E7] flex items-center gap-2">
                          <Upload className="w-4 h-4" />
                          {uploadingPhoto ? 'Uploading...' : 'Add Photo'}
                        </div>
                      </label>
                    </div>
                    
                    {photos[dispatch.id] && photos[dispatch.id].length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {photos[dispatch.id].map((photoUrl, idx) => (
                          <div key={idx} className="relative group">
                            <img 
                              src={photoUrl} 
                              alt={`Job photo ${idx + 1}`}
                              className="w-full h-24 object-cover rounded-[12px] clay-shadow-sm"
                            />
                            <button
                              onClick={() => removePhoto(dispatch.id, photoUrl)}
                              className="absolute -top-2 -right-2 clay-shadow-sm bg-[#FFE8F0] rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4 text-gray-700" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Notes Input for Completion */}
                {selectedDispatch?.id === dispatch.id && nextAction?.nextStatus === 'Complete' && (
                  <div className="mb-4">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Job Notes (Optional)
                    </label>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any notes about the job, materials used, follow-up needed, etc."
                      className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[100px]"
                    />
                  </div>
                )}

                {/* Action Button */}
                {nextAction && (
                  <Button
                    onClick={() => {
                      if (nextAction.nextStatus === 'Complete') {
                        if (selectedDispatch?.id === dispatch.id) {
                          handleStatusUpdate(dispatch, nextAction.nextStatus);
                        } else {
                          setSelectedDispatch(dispatch);
                        }
                      } else {
                        handleStatusUpdate(dispatch, nextAction.nextStatus);
                      }
                    }}
                    disabled={updateDispatchMutation.isPending}
                    className="w-full clay-button rounded-[16px] border-0 text-gray-800 font-bold h-14 text-lg"
                    style={{ backgroundColor: nextAction.color }}
                  >
                    {updateDispatchMutation.isPending ? 'Updating...' : 
                      selectedDispatch?.id === dispatch.id && nextAction.nextStatus === 'Complete' 
                      ? 'Confirm Completion'
                      : nextAction.label
                    }
                  </Button>
                )}

                {selectedDispatch?.id === dispatch.id && nextAction?.nextStatus === 'Complete' && (
                  <Button
                    onClick={() => {
                      setSelectedDispatch(null);
                      setNotes('');
                    }}
                    variant="outline"
                    className="w-full mt-2 clay-button rounded-[16px] border-0 bg-white/60"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
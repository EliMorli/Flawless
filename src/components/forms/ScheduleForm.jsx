import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function ScheduleForm({ onSubmit, onCancel, initialData }) {
  const eventData = initialData || {};
  
  const [formData, setFormData] = useState({
    project_id: eventData.project_id || '',
    client_id: eventData.client_id || '',
    title: eventData.title || '',
    description: eventData.description || '',
    event_type: eventData.event_type || 'Active Job',
    start_datetime: eventData.start_datetime ? new Date(eventData.start_datetime).toISOString().slice(0, 16) : '',
    end_datetime: eventData.end_datetime ? new Date(eventData.end_datetime).toISOString().slice(0, 16) : '',
    assigned_to: eventData.assigned_to || '',
    status: eventData.status || 'Scheduled',
    location: eventData.location || '',
    all_day: eventData.all_day || false,
    notes: eventData.notes || '',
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

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      start_datetime: new Date(formData.start_datetime).toISOString(),
      end_datetime: new Date(formData.end_datetime).toISOString(),
    });
  };

  const isEditing = !!(eventData && eventData.id);

  // Auto-fill location from project
  const handleProjectChange = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    if (project) {
      setFormData({
        ...formData,
        project_id: projectId,
        client_id: project.client_id || formData.client_id,
        location: project.address || formData.location,
        title: formData.title || project.project_name,
      });
    } else {
      setFormData({...formData, project_id: projectId});
    }
  };

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">
          {isEditing ? 'Edit Event' : 'Schedule Event'}
        </h3>
        <button 
          type="button"
          onClick={onCancel}
          className="clay-shadow-sm bg-white/80 rounded-[14px] p-2 hover:bg-[#FFE8F0] transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Event Title *</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            placeholder="e.g., Kitchen Remodel - Day 1"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Event Type *</Label>
            <Select value={formData.event_type} onValueChange={(value) => setFormData({...formData, event_type: value})}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Estimate", "Active Job", "Inspection", "Follow-up", "Maintenance", "Meeting", "Other"].map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Scheduled", "In Progress", "Completed", "Cancelled", "Rescheduled"].map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Start Date & Time *</Label>
            <Input
              type="datetime-local"
              value={formData.start_datetime}
              onChange={(e) => setFormData({...formData, start_datetime: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">End Date & Time *</Label>
            <Input
              type="datetime-local"
              value={formData.end_datetime}
              onChange={(e) => setFormData({...formData, end_datetime: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required
            />
          </div>
        </div>

        <div className="flex items-center space-x-2 clay-inset bg-white/30 rounded-[16px] p-4">
          <Checkbox 
            id="all_day"
            checked={formData.all_day}
            onCheckedChange={(checked) => setFormData({...formData, all_day: checked})}
          />
          <Label htmlFor="all_day" className="text-sm font-semibold text-gray-700 cursor-pointer">
            All Day Event
          </Label>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Related Project (Optional)</Label>
          <Select value={formData.project_id} onValueChange={handleProjectChange}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Select project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>No Project</SelectItem>
              {projects.map(project => (
                <SelectItem key={project.id} value={project.id}>
                  {project.project_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Related Client (Optional)</Label>
          <Select value={formData.client_id} onValueChange={(value) => setFormData({...formData, client_id: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Select client" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>No Client</SelectItem>
              {clients.map(client => (
                <SelectItem key={client.id} value={client.id}>
                  {client.client_type === 'Company' ? client.company_name : client.contact_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Assign To (Email)</Label>
          <Input
            type="email"
            value={formData.assigned_to}
            onChange={(e) => setFormData({...formData, assigned_to: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            placeholder="technician@example.com"
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Location</Label>
          <Input
            value={formData.location}
            onChange={(e) => setFormData({...formData, location: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            placeholder="Job site address"
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Description</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[80px]"
            placeholder="Event details..."
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Internal Notes</Label>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[60px]"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
            className="flex-1 clay-button rounded-[16px] border-0 bg-white/60 hover:bg-white/80"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1 clay-button rounded-[16px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold"
          >
            {isEditing ? 'Update Event' : 'Schedule Event'}
          </Button>
        </div>
      </div>
    </form>
  );
}
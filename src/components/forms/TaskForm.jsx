import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function TaskForm({ onSubmit, onCancel, initialData }) {
  const taskData = initialData || {};
  
  const [formData, setFormData] = useState({
    title: taskData.title || '',
    description: taskData.description || '',
    due_date: taskData.due_date || '',
    priority: taskData.priority || 'Medium',
    status: taskData.status || 'Open',
    assigned_to: taskData.assigned_to || '',
    project_id: taskData.project_id || '',
    notes: taskData.notes || '',
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const isEditing = !!(taskData && taskData.id);

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">
          {isEditing ? 'Edit Task' : 'New Task'}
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
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Task Title *</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            placeholder="What needs to be done?"
            required
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Description</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[80px]"
            placeholder="Task details..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Open", "In Progress", "Completed"].map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Priority</Label>
            <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value})}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Low", "Medium", "High", "Urgent"].map(priority => (
                  <SelectItem key={priority} value={priority}>{priority}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Due Date</Label>
          <Input
            type="date"
            value={formData.due_date}
            onChange={(e) => setFormData({...formData, due_date: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Related Project (Optional)</Label>
          <Select value={formData.project_id} onValueChange={(value) => setFormData({...formData, project_id: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Select a project" />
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
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Assign To (Email)</Label>
          <Input
            type="email"
            value={formData.assigned_to}
            onChange={(e) => setFormData({...formData, assigned_to: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            placeholder="user@example.com"
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Notes</Label>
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
            className="flex-1 clay-button rounded-[16px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800 font-semibold"
          >
            {isEditing ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </div>
    </form>
  );
}
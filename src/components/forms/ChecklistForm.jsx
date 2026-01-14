import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus } from "lucide-react";

export default function ChecklistForm({ projects = [], schedules = [], onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    project_id: "",
    schedule_id: "",
    title: "",
    items: [{ id: Date.now().toString(), description: "", completed: false }],
    created_for_technician: ""
  });

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { id: Date.now().toString(), description: "", completed: false }]
    });
  };

  const removeItem = (id) => {
    setFormData({
      ...formData,
      items: formData.items.filter(item => item.id !== id)
    });
  };

  const updateItem = (id, description) => {
    setFormData({
      ...formData,
      items: formData.items.map(item => 
        item.id === id ? { ...item, description } : item
      )
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || formData.items.length === 0) return;
    onSubmit(formData);
  };

  return (
    <div className="clay-shadow bg-white/60 rounded-[24px] p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Create Job Checklist</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Checklist Title</label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Pre-Job Safety Check"
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Project (Optional)</label>
            <Select value={formData.project_id} onValueChange={(value) => setFormData({ ...formData, project_id: value })}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>None</SelectItem>
                {projects.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.project_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Schedule Event (Optional)</label>
            <Select value={formData.schedule_id} onValueChange={(value) => setFormData({ ...formData, schedule_id: value })}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue placeholder="Select schedule" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>None</SelectItem>
                {schedules.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Technician Email (Optional)</label>
          <Input
            type="email"
            value={formData.created_for_technician}
            onChange={(e) => setFormData({ ...formData, created_for_technician: e.target.value })}
            placeholder="technician@Flawlessremodeling.com"
            className="clay-inset rounded-[16px] border-0 bg-white/50"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-gray-700">Checklist Items</label>
            <Button
              type="button"
              onClick={addItem}
              className="clay-button rounded-[12px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 text-sm px-3 h-8"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Item
            </Button>
          </div>
          
          <div className="space-y-2">
            {formData.items.map((item, index) => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600 w-6">{index + 1}.</span>
                <Input
                  value={item.description}
                  onChange={(e) => updateItem(item.id, e.target.value)}
                  placeholder="Check power tools"
                  className="clay-inset rounded-[12px] border-0 bg-white/50 flex-1"
                  required
                />
                {formData.items.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="clay-button rounded-[10px] border-0 bg-[#FFE8F0] hover:bg-[#EED8E0] p-2"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            onClick={onCancel}
            variant="outline"
            className="clay-button rounded-[16px] border-0 bg-white/60"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold"
          >
            Create Checklist
          </Button>
        </div>
      </form>
    </div>
  );
}
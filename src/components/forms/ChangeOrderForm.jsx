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

export default function ChangeOrderForm({ onSubmit, onCancel, initialData }) {
  const coData = initialData || {};
  
  const [formData, setFormData] = useState({
    project_id: coData.project_id || '',
    description: coData.description || '',
    amount: coData.amount || '',
    client_approved: coData.client_approved || false,
    approval_date: coData.approval_date || '',
    schedule_impact_days: coData.schedule_impact_days || '',
    status: coData.status || 'Pending',
    notes: coData.notes || '',
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount) || 0,
      schedule_impact_days: formData.schedule_impact_days ? parseInt(formData.schedule_impact_days) : null,
    });
  };

  const isEditing = !!(coData && coData.id);

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">{isEditing ? 'Edit Change Order' : 'New Change Order'}</h3>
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
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Project *</Label>
          <Select value={formData.project_id} onValueChange={(value) => setFormData({...formData, project_id: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Select project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map(project => (
                <SelectItem key={project.id} value={project.id}>
                  {project.project_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Description *</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[100px]"
            placeholder="Describe the change order..."
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Amount ($) *</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              placeholder="0.00"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Use negative value for credits</p>
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Schedule Impact (days)</Label>
            <Input
              type="number"
              value={formData.schedule_impact_days}
              onChange={(e) => setFormData({...formData, schedule_impact_days: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              placeholder="0"
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Status</Label>
          <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["Pending", "Approved", "Billed", "Rejected", "Cancelled"].map(status => (
                <SelectItem key={status} value={status}>{status}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-2 clay-inset bg-white/30 rounded-[16px] p-4">
          <Checkbox 
            id="client_approved"
            checked={formData.client_approved}
            onCheckedChange={(checked) => setFormData({...formData, client_approved: checked})}
          />
          <Label htmlFor="client_approved" className="text-sm font-semibold text-gray-700 cursor-pointer">
            Client Approved
          </Label>
        </div>

        {formData.client_approved && (
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Approval Date</Label>
            <Input
              type="date"
              value={formData.approval_date}
              onChange={(e) => setFormData({...formData, approval_date: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        )}

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Notes</Label>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[80px]"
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
            {isEditing ? 'Update Change Order' : 'Create Change Order'}
          </Button>
        </div>
      </div>
    </form>
  );
}
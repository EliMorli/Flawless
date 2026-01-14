import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function ProjectForm({ onSubmit, onCancel, initialData }) {
  const projectData = initialData || {};
  
  const [formData, setFormData] = useState({
    client_id: projectData.client_id || '',
    project_name: projectData.project_name || '',
    address: projectData.address || '',
    city: projectData.city || '',
    zip: projectData.zip || '',
    stage: projectData.stage || 'Estimate',
    start_date: projectData.start_date || '',
    target_end_date: projectData.target_end_date || '',
    contract_total: projectData.contract_total || '',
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
      contract_total: parseFloat(formData.contract_total) || 0,
      approved_change_orders: projectData.approved_change_orders || 0,
      total_invoiced: projectData.total_invoiced || 0,
      total_collected: projectData.total_collected || 0,
      subs_cost_to_date: projectData.subs_cost_to_date || 0,
      materials_cost_to_date: projectData.materials_cost_to_date || 0,
      general_expenses_to_date: projectData.general_expenses_to_date || 0,
      profit_to_date: projectData.profit_to_date || 0,
    });
  };

  const isEditing = !!(projectData && projectData.id);

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">{isEditing ? 'Edit Project' : 'New Project'}</h3>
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
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Client *</Label>
          <Select value={formData.client_id} onValueChange={(value) => setFormData({...formData, client_id: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Select a client" />
            </SelectTrigger>
            <SelectContent>
              {clients.map(client => (
                <SelectItem key={client.id} value={client.id}>
                  {client.client_type === 'Company' ? client.company_name : client.contact_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Project Name *</Label>
          <Input
            value={formData.project_name}
            onChange={(e) => setFormData({...formData, project_name: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            required
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Address *</Label>
          <Input
            value={formData.address}
            onChange={(e) => setFormData({...formData, address: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">City</Label>
            <Input
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">ZIP Code</Label>
            <Input
              value={formData.zip}
              onChange={(e) => setFormData({...formData, zip: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Stage</Label>
          <Select value={formData.stage} onValueChange={(value) => setFormData({...formData, stage: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["Lead", "Estimate", "In Progress", "Inspection", "Invoiced", "Paid", "Warranty", "Closed"].map(stage => (
                <SelectItem key={stage} value={stage}>{stage}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Start Date</Label>
            <Input
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({...formData, start_date: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Target End Date</Label>
            <Input
              type="date"
              value={formData.target_end_date}
              onChange={(e) => setFormData({...formData, target_end_date: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Contract Total ($)</Label>
          <Input
            type="number"
            value={formData.contract_total}
            onChange={(e) => setFormData({...formData, contract_total: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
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
            {isEditing ? 'Update Project' : 'Create Project'}
          </Button>
        </div>
      </div>
    </form>
  );
}
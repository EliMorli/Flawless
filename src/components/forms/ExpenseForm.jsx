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

export default function ExpenseForm({ onSubmit, onCancel, initialData = {} }) {
  const [formData, setFormData] = useState({
    project_id: initialData.project_id || '',
    date: initialData.date || new Date().toISOString().split('T')[0],
    category: initialData.category || 'Materials',
    vendor_name: initialData.vendor_name || '',
    amount: initialData.amount || '',
    paid: initialData.paid || false,
    payment_date: initialData.payment_date || '',
    payment_method: initialData.payment_method || '',
    notes: initialData.notes || '',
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
      amount: parseFloat(formData.amount),
    });
  };

  const categories = [
    "Subcontractor", "Materials", "Payroll", "Office", 
    "Equipment", "Permit", "Utilities", "Insurance", 
    "Marketing", "Other"
  ];

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">New Expense</h3>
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
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Project (Optional)</Label>
          <Select value={formData.project_id} onValueChange={(value) => setFormData({...formData, project_id: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue placeholder="Select project or leave blank" />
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

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Date *</Label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Category *</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Vendor Name *</Label>
          <Input
            value={formData.vendor_name}
            onChange={(e) => setFormData({...formData, vendor_name: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            required
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Amount ($) *</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({...formData, amount: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            required
          />
        </div>

        <div className="flex items-center space-x-2 clay-inset bg-white/30 rounded-[16px] p-4">
          <Checkbox 
            id="paid"
            checked={formData.paid}
            onCheckedChange={(checked) => setFormData({...formData, paid: checked})}
          />
          <Label htmlFor="paid" className="text-sm font-semibold text-gray-700 cursor-pointer">
            Mark as Paid
          </Label>
        </div>

        {formData.paid && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Date</Label>
              <Input
                type="date"
                value={formData.payment_date}
                onChange={(e) => setFormData({...formData, payment_date: e.target.value})}
                className="clay-inset rounded-[16px] border-0 bg-white/50"
              />
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Method</Label>
              <Input
                value={formData.payment_method}
                onChange={(e) => setFormData({...formData, payment_method: e.target.value})}
                className="clay-inset rounded-[16px] border-0 bg-white/50"
                placeholder="Cash, Check, ACH..."
              />
            </div>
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
            className="flex-1 clay-button rounded-[16px] border-0 bg-[#FFF4D6] hover:bg-[#EFE4C6] text-gray-800 font-semibold"
          >
            Create Expense
          </Button>
        </div>
      </div>
    </form>
  );
}
import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";

export default function PayrollForm({ onSubmit, onCancel, initialData = {} }) {
  const [formData, setFormData] = useState({
    week_start: initialData.week_start || '',
    week_end: initialData.week_end || '',
    employee_email: initialData.employee_email || '',
    hours: initialData.hours || '',
    rate: initialData.rate || '',
    gross_pay: initialData.gross_pay || '',
    paid: initialData.paid || false,
    payment_date: initialData.payment_date || '',
    notes: initialData.notes || '',
  });

  // Auto-calculate gross pay
  useEffect(() => {
    if (formData.hours && formData.rate) {
      const calculated = parseFloat(formData.hours) * parseFloat(formData.rate);
      setFormData(prev => ({...prev, gross_pay: calculated.toFixed(2)}));
    }
  }, [formData.hours, formData.rate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      hours: formData.hours ? parseFloat(formData.hours) : null,
      rate: formData.rate ? parseFloat(formData.rate) : null,
      gross_pay: parseFloat(formData.gross_pay),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">Weekly Payroll</h3>
        <button 
          type="button"
          onClick={onCancel}
          className="clay-shadow-sm bg-white/80 rounded-[14px] p-2 hover:bg-[#FFE8F0] transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Week Start *</Label>
            <Input
              type="date"
              value={formData.week_start}
              onChange={(e) => setFormData({...formData, week_start: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Week End *</Label>
            <Input
              type="date"
              value={formData.week_end}
              onChange={(e) => setFormData({...formData, week_end: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Employee Email *</Label>
          <Input
            type="email"
            value={formData.employee_email}
            onChange={(e) => setFormData({...formData, employee_email: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            placeholder="employee@company.com"
            required
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Hours</Label>
            <Input
              type="number"
              step="0.5"
              value={formData.hours}
              onChange={(e) => setFormData({...formData, hours: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Rate ($/hr)</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.rate}
              onChange={(e) => setFormData({...formData, rate: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Gross Pay ($) *</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.gross_pay}
              onChange={(e) => setFormData({...formData, gross_pay: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required
            />
          </div>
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
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Date</Label>
            <Input
              type="date"
              value={formData.payment_date}
              onChange={(e) => setFormData({...formData, payment_date: e.target.value})}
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
            placeholder="Overtime, bonuses, deductions..."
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
            className="flex-1 clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold"
          >
            Save Payroll
          </Button>
        </div>
      </div>
    </form>
  );
}
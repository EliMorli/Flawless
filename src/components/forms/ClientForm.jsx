import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";

export default function ClientForm({ onSubmit, onCancel, initialData }) {
  const clientData = initialData || {};
  
  const [formData, setFormData] = useState({
    client_type: clientData.client_type || 'Individual',
    company_name: clientData.company_name || '',
    contact_name: clientData.contact_name || '',
    phone: clientData.phone || '',
    email: clientData.email || '',
    billing_address: clientData.billing_address || '',
    payment_terms: clientData.payment_terms || 'Due on Receipt',
    default_sales_rep_email: clientData.default_sales_rep_email || '',
    notes: clientData.notes || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      is_active: true,
    });
  };

  const isEditing = !!(clientData && clientData.id);

  return (
    <form onSubmit={handleSubmit} className="clay-shadow bg-white/60 rounded-[24px] p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">{isEditing ? 'Edit Client' : 'New Client'}</h3>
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
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Client Type *</Label>
          <Select value={formData.client_type} onValueChange={(value) => setFormData({...formData, client_type: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Individual">Individual</SelectItem>
              <SelectItem value="Company">Company</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {formData.client_type === 'Company' && (
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Company Name *</Label>
            <Input
              value={formData.company_name}
              onChange={(e) => setFormData({...formData, company_name: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
              required={formData.client_type === 'Company'}
            />
          </div>
        )}

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Contact Name *</Label>
          <Input
            value={formData.contact_name}
            onChange={(e) => setFormData({...formData, contact_name: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Phone</Label>
            <Input
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <Label className="text-sm font-semibold text-gray-700 mb-2 block">Email</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Billing Address</Label>
          <Textarea
            value={formData.billing_address}
            onChange={(e) => setFormData({...formData, billing_address: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[80px]"
          />
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Terms</Label>
          <Select value={formData.payment_terms} onValueChange={(value) => setFormData({...formData, payment_terms: value})}>
            <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["Due on Receipt", "Net 7", "Net 15", "Net 30"].map(term => (
                <SelectItem key={term} value={term}>{term}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Notes</Label>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[100px]"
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
            {isEditing ? 'Update Client' : 'Create Client'}
          </Button>
        </div>
      </div>
    </form>
  );
}
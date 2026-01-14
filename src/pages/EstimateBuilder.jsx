import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function EstimateBuilderPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const estimateId = urlParams.get('id');

  const [formData, setFormData] = useState({
    estimate_number: `EST-${Date.now()}`,
    title: "",
    description: "",
    client_id: "",
    lead_id: "",
    sales_rep_email: "",
    line_items: [{ description: "", quantity: 1, unit_price: 0, total: 0, category: "Materials" }],
    subtotal: 0,
    tax_rate: 0,
    tax_amount: 0,
    total_amount: 0,
    status: "Draft",
    valid_until: "",
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: [],
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: [],
  });

  const { data: estimate } = useQuery({
    queryKey: ['estimate', estimateId],
    queryFn: () => estimateId ? base44.entities.Estimate.list().then(list => list.find(e => e.id === estimateId)) : null,
    enabled: !!estimateId,
  });

  useEffect(() => {
    if (estimate) {
      setFormData(estimate);
    }
  }, [estimate]);

  const saveEstimateMutation = useMutation({
    mutationFn: (data) => {
      if (estimateId) {
        return base44.entities.Estimate.update(estimateId, data);
      }
      return base44.entities.Estimate.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['estimates'] });
      navigate(createPageUrl('Estimates'));
    },
  });

  const addLineItem = () => {
    setFormData({
      ...formData,
      line_items: [...formData.line_items, { description: "", quantity: 1, unit_price: 0, total: 0, category: "Materials" }]
    });
  };

  const removeLineItem = (index) => {
    const newItems = formData.line_items.filter((_, i) => i !== index);
    setFormData({ ...formData, line_items: newItems });
    calculateTotals(newItems, formData.tax_rate);
  };

  const updateLineItem = (index, field, value) => {
    const newItems = [...formData.line_items];
    newItems[index][field] = value;
    
    if (field === 'quantity' || field === 'unit_price') {
      newItems[index].total = newItems[index].quantity * newItems[index].unit_price;
    }
    
    setFormData({ ...formData, line_items: newItems });
    calculateTotals(newItems, formData.tax_rate);
  };

  const calculateTotals = (items, taxRate) => {
    const subtotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
    const taxAmount = subtotal * (taxRate / 100);
    const totalAmount = subtotal + taxAmount;
    
    setFormData(prev => ({
      ...prev,
      subtotal,
      tax_amount: taxAmount,
      total_amount: totalAmount
    }));
  };

  const handleTaxRateChange = (rate) => {
    setFormData({ ...formData, tax_rate: rate });
    calculateTotals(formData.line_items, rate);
  };

  const handleSave = () => {
    saveEstimateMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
          {estimateId ? 'Edit Estimate' : 'New Estimate'}
        </h1>
        <p className="text-sm sm:text-base text-gray-600">Build a detailed estimate for your client</p>
      </div>

      <div className="clay-shadow bg-white/60 rounded-[24px] p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Estimate Number</label>
            <Input
              value={formData.estimate_number}
              onChange={(e) => setFormData({ ...formData, estimate_number: e.target.value })}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Valid Until</label>
            <Input
              type="date"
              value={formData.valid_until}
              onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Title</label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Kitchen Remodel"
            className="clay-inset rounded-[16px] border-0 bg-white/50"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Description</label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Project scope and details..."
            className="clay-inset rounded-[16px] border-0 bg-white/50"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Client</label>
            <Select value={formData.client_id} onValueChange={(value) => setFormData({ ...formData, client_id: value })}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map(c => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.client_type === 'Company' ? c.company_name : c.contact_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Lead (Optional)</label>
            <Select value={formData.lead_id} onValueChange={(value) => setFormData({ ...formData, lead_id: value })}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue placeholder="Select lead" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>None</SelectItem>
                {leads.map(l => (
                  <SelectItem key={l.id} value={l.id}>{l.client_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Sales Rep Email</label>
            <Input
              type="email"
              value={formData.sales_rep_email}
              onChange={(e) => setFormData({ ...formData, sales_rep_email: e.target.value })}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
        </div>
      </div>

      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Line Items</h2>
          <Button onClick={addLineItem} className="clay-button rounded-[14px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7]">
            <Plus className="w-4 h-4 mr-2" />
            Add Item
          </Button>
        </div>

        <div className="space-y-3">
          {formData.line_items.map((item, index) => (
            <div key={index} className="clay-inset bg-white/30 rounded-[16px] p-4">
              <div className="grid grid-cols-12 gap-3 items-end">
                <div className="col-span-12 md:col-span-4">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
                  <Input
                    value={item.description}
                    onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                    className="clay-inset rounded-[12px] border-0 bg-white/50 text-sm"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Category</label>
                  <Select value={item.category} onValueChange={(value) => updateLineItem(index, 'category', value)}>
                    <SelectTrigger className="clay-inset rounded-[12px] border-0 bg-white/50 text-sm h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['Labor', 'Materials', 'Equipment', 'Permits', 'Other'].map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-4 md:col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Qty</label>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateLineItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                    className="clay-inset rounded-[12px] border-0 bg-white/50 text-sm"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Unit Price</label>
                  <Input
                    type="number"
                    value={item.unit_price}
                    onChange={(e) => updateLineItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                    className="clay-inset rounded-[12px] border-0 bg-white/50 text-sm"
                  />
                </div>
                <div className="col-span-8 md:col-span-1">
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Total</label>
                  <p className="text-sm font-bold text-gray-800">${item.total.toFixed(2)}</p>
                </div>
                <div className="col-span-4 md:col-span-1">
                  {formData.line_items.length > 1 && (
                    <Button
                      onClick={() => removeLineItem(index)}
                      className="clay-button rounded-[10px] border-0 bg-[#FFE8F0] hover:bg-[#EED8E0] p-2 w-full"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="clay-inset bg-[#D4F4DD] rounded-[16px] p-4 mt-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Subtotal</span>
              <span className="text-lg font-bold text-gray-800">${formData.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Tax Rate (%)</span>
                <Input
                  type="number"
                  value={formData.tax_rate}
                  onChange={(e) => handleTaxRateChange(parseFloat(e.target.value) || 0)}
                  className="clay-inset rounded-[10px] border-0 bg-white/50 w-20 text-sm"
                />
              </div>
              <span className="text-lg font-bold text-gray-800">${formData.tax_amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t-2 border-white/50">
              <span className="text-base font-bold text-gray-800">Total</span>
              <span className="text-2xl font-bold text-[#6BA583]">${formData.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button onClick={() => navigate(createPageUrl('Estimates'))} variant="outline" className="clay-button rounded-[16px] border-0 bg-white/60">
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={saveEstimateMutation.isPending} className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold">
          <Save className="w-5 h-5 mr-2" />
          {estimateId ? 'Update' : 'Save'} Estimate
        </Button>
      </div>
    </div>
  );
}
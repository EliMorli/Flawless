import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, FileText, Trash2, CheckCircle } from "lucide-react";

export default function PurchaseOrdersPage() {
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    po_number: `PO-${Date.now()}`,
    project_id: "",
    vendor_name: "",
    vendor_contact: "",
    order_date: new Date().toISOString().split('T')[0],
    expected_delivery: "",
    line_items: [{ description: "", quantity: 1, unit_price: 0, total: 0 }],
    total_amount: 0,
    status: "Draft",
    notes: ""
  });
  const queryClient = useQueryClient();

  const { data: purchaseOrders = [] } = useQuery({
    queryKey: ['purchaseOrders'],
    queryFn: () => base44.entities.PurchaseOrder.list('-order_date'),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const createPOMutation = useMutation({
    mutationFn: (data) => base44.entities.PurchaseOrder.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
      setShowForm(false);
      resetForm();
    },
  });

  const updatePOMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PurchaseOrder.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchaseOrders'] });
    },
  });

  const resetForm = () => {
    setFormData({
      po_number: `PO-${Date.now()}`,
      project_id: "",
      vendor_name: "",
      vendor_contact: "",
      order_date: new Date().toISOString().split('T')[0],
      expected_delivery: "",
      line_items: [{ description: "", quantity: 1, unit_price: 0, total: 0 }],
      total_amount: 0,
      status: "Draft",
      notes: ""
    });
  };

  const addLineItem = () => {
    setFormData({
      ...formData,
      line_items: [...formData.line_items, { description: "", quantity: 1, unit_price: 0, total: 0 }]
    });
  };

  const updateLineItem = (index, field, value) => {
    const newItems = [...formData.line_items];
    newItems[index][field] = value;
    
    if (field === 'quantity' || field === 'unit_price') {
      newItems[index].total = newItems[index].quantity * newItems[index].unit_price;
    }
    
    const totalAmount = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
    setFormData({ ...formData, line_items: newItems, total_amount: totalAmount });
  };

  const removeLineItem = (index) => {
    const newItems = formData.line_items.filter((_, i) => i !== index);
    const totalAmount = newItems.reduce((sum, item) => sum + (item.total || 0), 0);
    setFormData({ ...formData, line_items: newItems, total_amount: totalAmount });
  };

  const approvePO = async (po) => {
    const user = await base44.auth.me();
    await updatePOMutation.mutateAsync({
      id: po.id,
      data: { ...po, status: "Sent", approved_by: user.email, approval_date: new Date().toISOString().split('T')[0] }
    });
  };

  const filteredPOs = filterStatus === 'all'
    ? purchaseOrders
    : purchaseOrders.filter(po => po.status === filterStatus);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Draft': return '#FFF4D6';
      case 'Sent': return '#D4E9F7';
      case 'Confirmed': return '#E5DEFF';
      case 'Delivered': return '#D4F4DD';
      case 'Invoiced': return '#FFE8F0';
      case 'Cancelled': return '#FFE5D9';
      default: return '#F0F0F0';
    }
  };

  return (
    <div className="space-y-6">
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Purchase Orders</h1>
            <p className="text-sm sm:text-base text-gray-600">Track and manage purchase orders</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12"
          >
            <Plus className="w-5 h-5 mr-2" />
            New PO
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#FFF4D6] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Draft</p>
          <p className="text-4xl font-bold text-gray-800">
            {purchaseOrders.filter(po => po.status === 'Draft').length}
          </p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Sent</p>
          <p className="text-4xl font-bold text-gray-800">
            {purchaseOrders.filter(po => po.status === 'Sent').length}
          </p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Delivered</p>
          <p className="text-4xl font-bold text-[#6BA583]">
            {purchaseOrders.filter(po => po.status === 'Delivered').length}
          </p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Total Value</p>
          <p className="text-3xl font-bold text-gray-800">
            ${purchaseOrders.reduce((sum, po) => sum + (po.total_amount || 0), 0).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'Draft', 'Sent', 'Confirmed', 'Delivered', 'Invoiced'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold whitespace-nowrap ${
              filterStatus === status ? 'bg-[#E5DEFF]' : 'bg-white/60'
            }`}
          >
            {status === 'all' ? 'All' : status}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Create Purchase Order</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">PO Number</label>
                <Input
                  value={formData.po_number}
                  onChange={(e) => setFormData({ ...formData, po_number: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Project</label>
                <Select value={formData.project_id} onValueChange={(value) => setFormData({ ...formData, project_id: value })}>
                  <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.project_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Vendor Name</label>
                <Input
                  value={formData.vendor_name}
                  onChange={(e) => setFormData({ ...formData, vendor_name: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Vendor Contact</label>
                <Input
                  value={formData.vendor_contact}
                  onChange={(e) => setFormData({ ...formData, vendor_contact: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Order Date</label>
                <Input
                  type="date"
                  value={formData.order_date}
                  onChange={(e) => setFormData({ ...formData, order_date: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Expected Delivery</label>
                <Input
                  type="date"
                  value={formData.expected_delivery}
                  onChange={(e) => setFormData({ ...formData, expected_delivery: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-semibold text-gray-700">Line Items</label>
                <Button onClick={addLineItem} className="clay-button rounded-[12px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
              <div className="space-y-2">
                {formData.line_items.map((item, index) => (
                  <div key={index} className="clay-inset bg-white/30 rounded-[14px] p-3 flex gap-2">
                    <Input
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                      className="clay-inset rounded-[12px] border-0 bg-white/50 text-sm flex-1"
                    />
                    <Input
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                      className="clay-inset rounded-[12px] border-0 bg-white/50 text-sm w-20"
                    />
                    <Input
                      type="number"
                      placeholder="Price"
                      value={item.unit_price}
                      onChange={(e) => updateLineItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                      className="clay-inset rounded-[12px] border-0 bg-white/50 text-sm w-24"
                    />
                    <span className="text-sm font-bold text-gray-800 w-24 flex items-center">${item.total.toFixed(2)}</span>
                    {formData.line_items.length > 1 && (
                      <Button
                        onClick={() => removeLineItem(index)}
                        className="clay-button rounded-[10px] border-0 bg-[#FFE8F0] hover:bg-[#EED8E0] p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-right mt-3">
                <span className="text-lg font-bold text-gray-800">Total: ${formData.total_amount.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Notes</label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="clay-inset rounded-[16px] border-0 bg-white/50"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button onClick={() => { setShowForm(false); resetForm(); }} variant="outline" className="clay-button rounded-[16px] border-0 bg-white/60">
                Cancel
              </Button>
              <Button
                onClick={() => createPOMutation.mutate(formData)}
                disabled={createPOMutation.isPending}
                className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold"
              >
                Create PO
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {filteredPOs.map((po) => (
          <div
            key={po.id}
            className="clay-shadow rounded-[20px] p-6"
            style={{ backgroundColor: getStatusColor(po.status) }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="clay-shadow-sm bg-white/80 rounded-[14px] p-2.5">
                    <FileText className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">PO #{po.po_number}</h3>
                    <p className="text-sm text-gray-600">{po.vendor_name}</p>
                  </div>
                  <span className={`clay-shadow-sm rounded-[12px] px-3 py-1 text-sm font-semibold ${
                    po.status === 'Delivered' ? 'bg-[#6BA583] text-white' : 'bg-white/80 text-gray-700'
                  }`}>
                    {po.status}
                  </span>
                </div>

                <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-1">Total Amount</p>
                      <p className="text-xl font-bold text-gray-800">${po.total_amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-1">Order Date</p>
                      <p className="text-sm font-semibold text-gray-800">{po.order_date}</p>
                    </div>
                    {po.expected_delivery && (
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">Expected Delivery</p>
                        <p className="text-sm font-semibold text-gray-800">{po.expected_delivery}</p>
                      </div>
                    )}
                  </div>
                </div>

                {po.status === 'Draft' && (
                  <Button
                    onClick={() => approvePO(po)}
                    className="clay-button rounded-[12px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 text-sm mt-3"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve & Send
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
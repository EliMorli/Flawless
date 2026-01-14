import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, FileEdit, Calendar, DollarSign, CheckCircle, XCircle, Clock, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import ChangeOrderForm from "../components/forms/ChangeOrderForm";

export default function ChangeOrdersPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingCO, setEditingCO] = useState(null);
  const queryClient = useQueryClient();

  const { data: changeOrders = [], isLoading } = useQuery({
    queryKey: ['changeOrders'],
    queryFn: () => base44.entities.ChangeOrder.list('-created_at'),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const createCOMutation = useMutation({
    mutationFn: (coData) => base44.entities.ChangeOrder.create(coData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['changeOrders'] });
      setShowForm(false);
    },
  });

  const updateCOMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ChangeOrder.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['changeOrders'] });
      setShowForm(false);
      setEditingCO(null);
    },
  });

  const deleteCOMutation = useMutation({
    mutationFn: (id) => base44.entities.ChangeOrder.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['changeOrders'] });
    },
  });

  const handleEdit = (co) => {
    setEditingCO(co);
    setShowForm(true);
  };

  const handleDelete = async (coId) => {
    if (window.confirm('Are you sure you want to delete this change order?')) {
      await deleteCOMutation.mutateAsync(coId);
    }
  };

  const handleSubmit = (data) => {
    if (editingCO) {
      updateCOMutation.mutate({ id: editingCO.id, data });
    } else {
      createCOMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCO(null);
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.project_name || 'Unknown Project';
  };

  const filteredChangeOrders = filterStatus === 'all'
    ? changeOrders
    : changeOrders.filter(co => co.status === filterStatus);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return '#FFF4D6';
      case 'Approved': return '#D4F4DD';
      case 'Billed': return '#D4E9F7';
      case 'Rejected': return '#FFE8F0';
      case 'Cancelled': return '#F0F0F0';
      default: return '#E5DEFF';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved': return CheckCircle;
      case 'Rejected': return XCircle;
      case 'Cancelled': return XCircle;
      default: return Clock;
    }
  };

  const totalPending = changeOrders
    .filter(co => co.status === 'Pending')
    .reduce((sum, co) => sum + (co.amount || 0), 0);

  const totalApproved = changeOrders
    .filter(co => co.status === 'Approved')
    .reduce((sum, co) => sum + (co.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Change Orders</h1>
            <p className="text-sm sm:text-base text-gray-600">Track project modifications and adjustments</p>
          </div>
          <Button
            onClick={() => {
              setEditingCO(null);
              setShowForm(true);
            }}
            className="clay-button rounded-[18px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Change Order
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total COs</p>
          <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">{changeOrders.length}</p>
        </div>
        <div className="clay-shadow bg-[#FFF4D6] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Pending</p>
          <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">${totalPending.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Approved</p>
          <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#6BA583]">${totalApproved.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Billed</p>
          <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800">
            {changeOrders.filter(co => co.status === 'Billed').length}
          </p>
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {['all', 'Pending', 'Approved', 'Billed', 'Rejected', 'Cancelled'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              filterStatus === status ? 'bg-[#E5DEFF]' : 'bg-white/60'
            }`}
          >
            {status === 'all' ? 'All' : status} (
              {status === 'all' 
                ? changeOrders.length 
                : changeOrders.filter(co => co.status === status).length
              }
            )
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <ChangeOrderForm
          initialData={editingCO}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          projects={projects} // Pass projects to the form for project selection
        />
      )}

      {/* Change Orders List */}
      <div className="grid gap-4">
        {filteredChangeOrders.map((co) => {
          const StatusIcon = getStatusIcon(co.status);
          
          return (
            <div
              key={co.id}
              className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
              style={{ backgroundColor: getStatusColor(co.status) }}
            >
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex-1 w-full">
                  <div className="flex items-start gap-2 sm:gap-3 mb-3">
                    <div className="clay-shadow-sm bg-white/80 rounded-[12px] sm:rounded-[14px] p-2 sm:p-2.5 flex-shrink-0">
                      <FileEdit className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-gray-800 break-words">
                        {getProjectName(co.project_id)}
                      </h3>
                      {co.created_at && (
                        <p className="text-xs sm:text-sm text-gray-600">
                          {format(new Date(co.created_at), 'MMM d, yyyy')}
                        </p>
                      )}
                      <span 
                        className={`clay-shadow-sm rounded-[10px] sm:rounded-[12px] px-2 sm:px-3 py-1 text-[10px] sm:text-sm font-semibold inline-flex items-center gap-1 sm:gap-2 mt-2 ${
                          co.status === 'Approved' ? 'bg-[#6BA583] text-white' :
                          co.status === 'Rejected' || co.status === 'Cancelled' ? 'bg-[#E06B8F] text-white' :
                          'bg-white/80 text-gray-700'
                        }`}
                      >
                        <StatusIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                        {co.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-700 clay-inset bg-white/30 rounded-[12px] sm:rounded-[14px] p-3 mb-3 break-words">
                    {co.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-600">
                    {co.client_approved && co.approval_date && (
                      <div className="flex items-center gap-1 sm:gap-2">
                        <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-[#6BA583] flex-shrink-0" />
                        <span>Approved: {format(new Date(co.approval_date), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                    {co.schedule_impact_days && (
                      <div className="flex items-center gap-1 sm:gap-2">
                        <Calendar className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span>Impact: {co.schedule_impact_days} days</span>
                      </div>
                    )}
                  </div>

                  {co.notes && (
                    <p className="text-[10px] sm:text-xs text-gray-600 mt-3 italic break-words">
                      Note: {co.notes}
                    </p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 w-full sm:w-auto sm:ml-6">
                  <div className="text-left sm:text-right">
                    <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Amount</p>
                    <p className={`text-xl sm:text-2xl lg:text-3xl font-bold ${co.amount >= 0 ? 'text-gray-800' : 'text-[#E06B8F]'}`}>
                      {co.amount >= 0 ? '+' : ''}{co.amount < 0 ? '-' : ''}${Math.abs(co.amount || 0).toLocaleString()}
                    </p>
                    {co.amount < 0 && (
                      <p className="text-[10px] sm:text-xs text-gray-600 mt-1">Credit</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(co)}
                      className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#D4E9F7] transition-colors"
                      title="Edit change order"
                    >
                      <Pencil className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                    </button>
                    <button
                      onClick={() => handleDelete(co.id)}
                      className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#FFE8F0] transition-colors"
                      title="Delete change order"
                    >
                      <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
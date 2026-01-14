import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Phone, Mail, Calendar, TrendingUp, Pencil, Trash2, CheckCircle, Search, UserPlus } from "lucide-react";
import LeadForm from "../components/forms/LeadForm";
import { format, isPast, parseISO } from "date-fns";

export default function LeadsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [convertingLead, setConvertingLead] = useState(null);
  const queryClient = useQueryClient();

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list('-date_created'),
    initialData: [],
  });

  const createLeadMutation = useMutation({
    mutationFn: (leadData) => base44.entities.Lead.create(leadData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setShowForm(false);
    },
  });

  const updateLeadMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Lead.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setShowForm(false);
      setEditingLead(null);
    },
  });

  const deleteLeadMutation = useMutation({
    mutationFn: (id) => base44.entities.Lead.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });

  const convertLeadMutation = useMutation({
    mutationFn: async (lead) => {
      // Create client
      const clientData = {
        client_type: 'Individual',
        contact_name: lead.client_name,
        phone: lead.contact_phone || '',
        email: lead.contact_email || '',
        notes: lead.notes || '',
      };
      const client = await base44.entities.Client.create(clientData);
      
      // Update lead status
      await base44.entities.Lead.update(lead.id, { status: 'Won' });
      
      return client;
    },
    onSuccess: (client) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setConvertingLead(null);
      alert(`Lead converted to client successfully! Client ID: ${client.id}`);
    },
    onError: (error) => {
      console.error('Failed to convert lead:', error);
      alert('Failed to convert lead. Please try again.');
    },
  });

  const handleEdit = (lead) => {
    setEditingLead(lead);
    setShowForm(true);
  };

  const handleDelete = async (leadId) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      await deleteLeadMutation.mutateAsync(leadId);
    }
  };

  const handleSubmit = (data) => {
    if (editingLead) {
      updateLeadMutation.mutate({ id: editingLead.id, data });
    } else {
      createLeadMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingLead(null);
  };

  const handleConvert = async (lead) => {
    if (window.confirm(`Convert "${lead.client_name}" to a client?`)) {
      await convertLeadMutation.mutateAsync(lead);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'New': return '#FFE5D9';
      case 'Contacted': return '#D4E9F7';
      case 'Estimate Sent': return '#FFF4D6';
      case 'Won': return '#D4F4DD';
      case 'Lost': return '#FFE8F0';
      default: return '#E5DEFF';
    }
  };

  const statusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});

  // Filter and search leads
  const filteredLeads = leads.filter(lead => {
    const statusMatch = filterStatus === 'all' || lead.status === filterStatus;
    const searchMatch = searchQuery === '' || 
      lead.client_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.contact_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.contact_phone?.includes(searchQuery);
    return statusMatch && searchMatch;
  });

  // Identify leads needing follow-up
  const needsFollowUp = leads.filter(lead => 
    lead.follow_up_date && 
    isPast(parseISO(lead.follow_up_date)) && 
    !['Won', 'Lost'].includes(lead.status)
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Leads</h1>
            <p className="text-sm sm:text-base text-gray-600">Track and convert your sales pipeline</p>
          </div>
          <Button
            onClick={() => {
              setEditingLead(null);
              setShowForm(true);
            }}
            className="clay-button rounded-[18px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Lead
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="clay-shadow bg-white/60 rounded-[20px] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              placeholder="Search leads by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="clay-inset rounded-[16px] border-0 bg-white/50 pl-10"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
            {['all', 'New', 'Contacted', 'Estimate Sent', 'Won', 'Lost'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`clay-button rounded-[14px] px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap ${
                  filterStatus === status ? 'bg-[#E5DEFF]' : 'bg-white/60'
                }`}
              >
                {status === 'all' ? 'All' : status}
              </button>
            ))}
          </div>
        </div>
        {needsFollowUp > 0 && (
          <div className="mt-4 clay-shadow-sm bg-[#FFE8F0] rounded-[14px] px-4 py-3 flex items-center gap-3">
            <Calendar className="w-5 h-5 text-[#E06B8F]" />
            <span className="text-sm font-semibold text-gray-800">
              {needsFollowUp} lead{needsFollowUp > 1 ? 's' : ''} need{needsFollowUp === 1 ? 's' : ''} follow-up!
            </span>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {['New', 'Contacted', 'Estimate Sent', 'Won', 'Lost'].map(status => (
          <div 
            key={status}
            className="clay-shadow rounded-[16px] sm:rounded-[20px] p-3 sm:p-4"
            style={{ backgroundColor: getStatusColor(status) }}
          >
            <p className="text-xs sm:text-sm font-medium text-gray-600">{status}</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800 mt-1">{statusCounts[status] || 0}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <LeadForm
          initialData={editingLead}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Leads List */}
      <div className="grid gap-4">
        {filteredLeads.length === 0 ? (
          <div className="clay-shadow bg-white/60 rounded-[20px] p-12 text-center">
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-semibold">No leads found</p>
            <p className="text-sm text-gray-500 mt-1">Try adjusting your filters or search query</p>
          </div>
        ) : (
          filteredLeads.map((lead) => {
            const isOverdue = lead.follow_up_date && isPast(parseISO(lead.follow_up_date)) && !['Won', 'Lost'].includes(lead.status);
            
            return (
          <div
            key={lead.id}
            className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
            style={{ backgroundColor: getStatusColor(lead.status) }}
          >
            <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
              <div className="flex-1 w-full lg:w-auto">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800">{lead.client_name}</h3>
                  <span className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold text-gray-700">
                    {lead.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
                  {lead.contact_phone && (
                    <div className="flex items-center gap-2">
                      <div className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2">
                        <Phone className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                      </div>
                      <span className="text-xs sm:text-sm text-gray-700 break-all">{lead.contact_phone}</span>
                    </div>
                  )}
                  {lead.contact_email && (
                    <div className="flex items-center gap-2">
                      <div className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2">
                        <Mail className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                      </div>
                      <span className="text-xs sm:text-sm text-gray-700 break-all">{lead.contact_email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <div className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2">
                      <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                    </div>
                    <span className="text-xs sm:text-sm text-gray-700">{lead.project_type}</span>
                  </div>
                  {lead.follow_up_date && (
                    <div className="flex items-center gap-2">
                      <div className={`clay-shadow-sm rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2 ${
                        isOverdue ? 'bg-[#FFE8F0]' : 'bg-white/80'
                      }`}>
                        <Calendar className={`w-3 h-3 sm:w-4 sm:h-4 ${isOverdue ? 'text-[#E06B8F]' : 'text-gray-600'}`} />
                      </div>
                      <span className={`text-xs sm:text-sm font-semibold ${isOverdue ? 'text-[#E06B8F]' : 'text-gray-700'}`}>
                        Follow up: {format(new Date(lead.follow_up_date), 'MMM d')}
                        {isOverdue && ' (Overdue)'}
                      </span>
                    </div>
                  )}
                </div>

                {lead.notes && (
                  <p className="text-xs sm:text-sm text-gray-600 clay-inset bg-white/30 rounded-[12px] sm:rounded-[14px] p-2 sm:p-3">
                    {lead.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-row lg:flex-col items-end justify-between lg:justify-start gap-3 w-full lg:w-auto lg:ml-6">
                <div className="text-left lg:text-right">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Est. Value</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-800">
                    ${(lead.estimated_value || 0).toLocaleString()}
                  </p>
                  <p className="text-[10px] sm:text-xs text-gray-600 mt-1 sm:mt-2">
                    Source: {lead.lead_source}
                  </p>
                </div>

                <div className="flex gap-2">
                  {!['Won', 'Lost'].includes(lead.status) && (
                    <button
                      onClick={() => handleConvert(lead)}
                      className="clay-shadow-sm bg-[#D4F4DD] rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2 hover:bg-[#C4E4CD] transition-colors"
                      title="Convert to client"
                      disabled={convertLeadMutation.isPending}
                    >
                      <UserPlus className="w-3 h-3 sm:w-4 sm:h-4 text-[#6BA583]" />
                    </button>
                  )}
                  <button
                    onClick={() => handleEdit(lead)}
                    className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2 hover:bg-[#D4E9F7] transition-colors"
                    title="Edit lead"
                  >
                    <Pencil className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => handleDelete(lead.id)}
                    className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2 hover:bg-[#FFE8F0] transition-colors"
                    title="Delete lead"
                  >
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                  </button>
                </div>
              </div>
            </div>
          </div>
            );
          })
        )}
      </div>
    </div>
  );
}
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Phone, Mail, MessageSquare, Users, FileText, Calendar, AlertCircle, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import CommunicationForm from "../components/forms/CommunicationForm";

export default function CommunicationsPage() {
  const [filterType, setFilterType] = useState('all');
  const [filterFollowUp, setFilterFollowUp] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingComm, setEditingComm] = useState(null);
  const queryClient = useQueryClient();

  const { data: communications = [], isLoading } = useQuery({
    queryKey: ['communications'],
    queryFn: () => base44.entities.Communication.list('-timestamp'),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: [],
  });

  const createCommMutation = useMutation({
    mutationFn: (commData) => base44.entities.Communication.create(commData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
      setShowForm(false);
    },
  });

  const updateCommMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Communication.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
      setShowForm(false);
      setEditingComm(null);
    },
  });

  const deleteCommMutation = useMutation({
    mutationFn: (id) => base44.entities.Communication.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
    },
  });

  const handleEdit = (comm) => {
    setEditingComm(comm);
    setShowForm(true);
  };

  const handleDelete = async (commId) => {
    if (window.confirm('Are you sure you want to delete this communication?')) {
      await deleteCommMutation.mutateAsync(commId);
    }
  };

  const handleSubmit = (data) => {
    if (editingComm) {
      updateCommMutation.mutate({ id: editingComm.id, data });
    } else {
      createCommMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingComm(null);
  };

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.project_name || null;
  };

  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client?.client_type === 'Company' ? client.company_name : client?.contact_name || null;
  };

  const filteredCommunications = communications.filter(comm => {
    const typeMatch = filterType === 'all' || comm.type === filterType;
    const followUpMatch = filterFollowUp === 'all' || 
      (filterFollowUp === 'required' && comm.follow_up_required) ||
      (filterFollowUp === 'none' && !comm.follow_up_required);
    return typeMatch && followUpMatch;
  });

  const getTypeColor = (type) => {
    switch (type) {
      case 'Call': return '#E5DEFF';
      case 'Text': return '#FFE5D9';
      case 'Email': return '#D4E9F7';
      case 'Meeting': return '#D4F4DD';
      case 'Note': return '#FFF4D6';
      default: return '#FFE8F0';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Call': return Phone;
      case 'Text': return MessageSquare;
      case 'Email': return Mail;
      case 'Meeting': return Users;
      case 'Note': return FileText;
      default: return MessageSquare;
    }
  };

  const needFollowUp = communications.filter(c => c.follow_up_required && !c.follow_up_date).length;
  const scheduledFollowUps = communications.filter(c => c.follow_up_required && c.follow_up_date).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Communications</h1>
            <p className="text-sm sm:text-base text-gray-600">Track all client and project interactions</p>
          </div>
          <Button
            onClick={() => {
              setEditingComm(null);
              setShowForm(true);
            }}
            className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            Log Communication
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{communications.length}</p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Need Follow Up</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#E06B8F]">{needFollowUp}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Scheduled</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">{scheduledFollowUps}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">This Week</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            {communications.filter(c => {
              const weekAgo = new Date();
              weekAgo.setDate(weekAgo.getDate() - 7);
              return new Date(c.timestamp) >= weekAgo;
            }).length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setFilterType('all')}
            className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap ${
              filterType === 'all' ? 'bg-[#E5DEFF]' : 'bg-white/60'
            }`}
          >
            All Types
          </button>
          {['Call', 'Text', 'Email', 'Meeting', 'Note'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap`}
              style={{ 
                backgroundColor: filterType === type ? getTypeColor(type) : 'rgba(255,255,255,0.6)'
              }}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {['all', 'required', 'none'].map(status => (
            <button
              key={status}
              onClick={() => setFilterFollowUp(status)}
              className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold ${
                filterFollowUp === status ? 'bg-[#FFE8F0]' : 'bg-white/60'
              }`}
            >
              {status === 'all' ? 'All Follow-ups' : status === 'required' ? 'Follow-up Required' : 'No Follow-up'}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <CommunicationForm
          initialData={editingComm}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Communications List */}
      <div className="grid gap-4">
        {filteredCommunications.map((comm) => {
          const TypeIcon = getTypeIcon(comm.type);
          const projectName = comm.project_id ? getProjectName(comm.project_id) : null;
          const clientName = comm.client_id ? getClientName(comm.client_id) : null;
          
          return (
            <div
              key={comm.id}
              className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
              style={{ backgroundColor: getTypeColor(comm.type) }}
            >
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex-1 w-full">
                  <div className="flex items-start gap-2 sm:gap-3 mb-3">
                    <div className="clay-shadow-sm bg-white/80 rounded-[12px] sm:rounded-[14px] p-2 sm:p-2.5 flex-shrink-0">
                      <TypeIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-gray-800">{comm.type}</h3>
                        {comm.follow_up_required && (
                          <span className="clay-shadow-sm bg-[#FFE8F0] rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold text-[#E06B8F] inline-flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Follow-up
                          </span>
                        )}
                      </div>
                      {comm.timestamp && (
                        <p className="text-xs sm:text-sm text-gray-600">
                          {format(new Date(comm.timestamp), 'MMM d, yyyy h:mm a')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="clay-inset bg-white/30 rounded-[14px] sm:rounded-[16px] p-3 sm:p-4 mb-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3">
                      <div>
                        <p className="text-[10px] sm:text-xs font-medium text-gray-600">From</p>
                        <p className="text-xs sm:text-sm font-semibold text-gray-800 break-all">{comm.sender}</p>
                      </div>
                      <div>
                        <p className="text-[10px] sm:text-xs font-medium text-gray-600">To</p>
                        <p className="text-xs sm:text-sm font-semibold text-gray-800 break-all">{comm.receiver}</p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-700 break-words">{comm.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600">
                    {projectName && (
                      <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-3 py-1 font-medium">
                        Project: {projectName}
                      </span>
                    )}
                    {clientName && (
                      <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-3 py-1 font-medium">
                        Client: {clientName}
                      </span>
                    )}
                    {comm.follow_up_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>Follow-up: {format(new Date(comm.follow_up_date), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                  </div>

                  {comm.attachment_url && (
                    <a 
                      href={comm.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-3 clay-shadow-sm bg-white/80 rounded-[12px] px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white transition-colors"
                    >
                      📎 View Attachment
                    </a>
                  )}
                </div>

                <div className="flex flex-row sm:flex-col gap-2 w-full sm:w-auto justify-end sm:ml-6">
                  <button
                    onClick={() => handleEdit(comm)}
                    className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#D4E9F7] transition-colors"
                    title="Edit communication"
                  >
                    <Pencil className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => handleDelete(comm.id)}
                    className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#FFE8F0] transition-colors"
                    title="Delete communication"
                  >
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
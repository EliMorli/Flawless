import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Building2, User, Phone, Mail, Search, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import ClientForm from "../components/forms/ClientForm";

export default function ClientsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const queryClient = useQueryClient();

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list('-created_at'),
    initialData: [],
  });

  const createClientMutation = useMutation({
    mutationFn: (clientData) => base44.entities.Client.create(clientData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowForm(false);
    },
  });

  const updateClientMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Client.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowForm(false);
      setEditingClient(null);
    },
  });

  const deleteClientMutation = useMutation({
    mutationFn: (id) => base44.entities.Client.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });

  const handleEdit = (client) => {
    setEditingClient(client);
    setShowForm(true);
  };

  const handleDelete = async (clientId) => {
    if (window.confirm('Are you sure you want to delete this client?')) {
      await deleteClientMutation.mutateAsync(clientId);
    }
  };

  const handleSubmit = (data) => {
    if (editingClient) {
      updateClientMutation.mutate({ id: editingClient.id, data });
    } else {
      createClientMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingClient(null);
  };

  const filteredClients = clients.filter(client => {
    const search = searchTerm.toLowerCase();
    return (
      client.contact_name?.toLowerCase().includes(search) ||
      client.company_name?.toLowerCase().includes(search) ||
      client.email?.toLowerCase().includes(search) ||
      client.phone?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Clients</h1>
            <p className="text-gray-600">Manage your client relationships</p>
          </div>
          <Button
            onClick={() => {
              setEditingClient(null);
              setShowForm(true);
            }}
            className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Client
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search clients by name, email, or phone..."
            className="clay-inset rounded-[18px] border-0 bg-white/50 pl-12 h-12"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-6">
        <div className="clay-shadow bg-[#E5DEFF] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Total Clients</p>
          <p className="text-4xl font-bold text-gray-800">{clients.length}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Companies</p>
          <p className="text-4xl font-bold text-gray-800">
            {clients.filter(c => c.client_type === 'Company').length}
          </p>
        </div>
        <div className="clay-shadow bg-[#FFE5D9] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Individuals</p>
          <p className="text-4xl font-bold text-gray-800">
            {clients.filter(c => c.client_type === 'Individual').length}
          </p>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <ClientForm
          initialData={editingClient}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Clients Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredClients.length === 0 ? (
          <div className="clay-shadow bg-white/60 rounded-[20px] p-12 text-center col-span-2">
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-semibold">No clients found</p>
            <p className="text-sm text-gray-500 mt-1">Try adjusting your search query</p>
          </div>
        ) : (
          filteredClients.map((client) => (
          <div
            key={client.id}
            className="clay-shadow bg-white/60 rounded-[20px] p-6 transition-all duration-300 hover:scale-[1.02] relative"
          >
            <Link
              to={`${createPageUrl('ClientDetail')}?id=${client.id}`}
              className="flex items-start gap-4"
            >
              <div 
                className="clay-shadow-sm rounded-[16px] p-3"
                style={{ 
                  backgroundColor: client.client_type === 'Company' ? '#D4E9F7' : '#FFE5D9' 
                }}
              >
                {client.client_type === 'Company' ? (
                  <Building2 className="w-6 h-6 text-gray-700" />
                ) : (
                  <User className="w-6 h-6 text-gray-700" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-gray-800 mb-1">
                  {client.client_type === 'Company' ? client.company_name : client.contact_name}
                </h3>
                {client.client_type === 'Company' && client.contact_name && (
                  <p className="text-sm text-gray-600 mb-2">Contact: {client.contact_name}</p>
                )}
                
                <div className="space-y-2 mt-3">
                  {client.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{client.phone}</span>
                    </div>
                  )}
                  {client.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{client.email}</span>
                    </div>
                  )}
                </div>

                {client.payment_terms && (
                  <div className="mt-3">
                    <span className="clay-shadow-sm bg-white/80 rounded-[12px] px-3 py-1 text-xs font-semibold text-gray-700">
                      {client.payment_terms}
                    </span>
                    </div>
                    )}
                    </div>
                    </Link>

                    <div className="absolute top-4 right-4 flex gap-2">
                    <button
                    onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleEdit(client);
                    }}
                    className="clay-shadow-sm bg-white/80 rounded-[12px] p-2 hover:bg-[#D4E9F7] transition-colors"
                    title="Edit client"
                    >
                    <Pencil className="w-4 h-4 text-gray-700" />
                    </button>
                    <button
                    onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(client.id);
                    }}
                    className="clay-shadow-sm bg-white/80 rounded-[12px] p-2 hover:bg-[#FFE8F0] transition-colors"
                    title="Delete client"
                    >
                    <Trash2 className="w-4 h-4 text-gray-700" />
                    </button>
                    </div>
                    </div>
                    ))
                    )}
                    </div>
    </div>
  );
}
import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Building2, User, Phone, Mail, MapPin, Briefcase, FileText, DollarSign, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

export default function ClientDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const clientId = urlParams.get('id');

  const { data: client, isLoading } = useQuery({
    queryKey: ['client', clientId],
    queryFn: async () => {
      const clients = await base44.entities.Client.list();
      return clients.find(c => c.id === clientId);
    },
    enabled: !!clientId,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects', clientId],
    queryFn: async () => {
      const allProjects = await base44.entities.Project.list();
      return allProjects.filter(p => p.client_id === clientId);
    },
    enabled: !!clientId,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', clientId],
    queryFn: async () => {
      const allInvoices = await base44.entities.Invoice.list();
      return allInvoices.filter(inv => inv.client_id === clientId);
    },
    enabled: !!clientId,
  });

  const { data: communications = [] } = useQuery({
    queryKey: ['communications', clientId],
    queryFn: async () => {
      const allComms = await base44.entities.Communication.list('-timestamp');
      return allComms.filter(c => c.client_id === clientId);
    },
    enabled: !!clientId,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['documents', clientId],
    queryFn: async () => {
      const allDocs = await base44.entities.Document.list();
      return allDocs.filter(d => d.client_id === clientId);
    },
    enabled: !!clientId,
  });

  if (isLoading || !client) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl font-semibold text-gray-600">Loading client...</div>
      </div>
    );
  }

  const clientName = client.client_type === 'Company' ? client.company_name : client.contact_name;
  const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);
  const totalPaid = invoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);
  const totalOutstanding = totalInvoiced - totalPaid;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <Link 
          to={createPageUrl('Clients')}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Clients
        </Link>

        <div className="flex items-start gap-6">
          <div 
            className="clay-shadow-sm rounded-[20px] p-4"
            style={{ backgroundColor: client.client_type === 'Company' ? '#D4E9F7' : '#FFE5D9' }}
          >
            {client.client_type === 'Company' ? (
              <Building2 className="w-12 h-12 text-gray-700" />
            ) : (
              <User className="w-12 h-12 text-gray-700" />
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">{clientName}</h1>
            <span className="clay-shadow-sm bg-white/80 rounded-[12px] px-3 py-1 text-sm font-semibold text-gray-700">
              {client.client_type}
            </span>
          </div>
        </div>
      </div>

      {/* Client Information */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Contact Information</h2>
          <div className="space-y-4">
            {client.client_type === 'Company' && client.contact_name && (
              <div>
                <p className="text-sm font-medium text-gray-600">Primary Contact</p>
                <p className="text-lg font-semibold text-gray-800">{client.contact_name}</p>
              </div>
            )}
            {client.phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Phone</p>
                  <p className="text-gray-800">{client.phone}</p>
                </div>
              </div>
            )}
            {client.email && (
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Email</p>
                  <p className="text-gray-800">{client.email}</p>
                </div>
              </div>
            )}
            {client.billing_address && (
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-600 mt-1" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Billing Address</p>
                  <p className="text-gray-800">{client.billing_address}</p>
                </div>
              </div>
            )}
            {client.payment_terms && (
              <div>
                <p className="text-sm font-medium text-gray-600">Payment Terms</p>
                <span className="clay-shadow-sm bg-[#D4F4DD] rounded-[10px] px-3 py-1 text-sm font-semibold text-gray-700 inline-block mt-1">
                  {client.payment_terms}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Financial Summary */}
        <div className="clay-shadow bg-[#D4E9F7] rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Financial Summary</h2>
          <div className="space-y-4">
            <div className="clay-inset bg-white/30 rounded-[16px] p-4">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Invoiced</p>
              <p className="text-3xl font-bold text-gray-800">${totalInvoiced.toLocaleString()}</p>
            </div>
            <div className="clay-inset bg-white/30 rounded-[16px] p-4">
              <p className="text-sm font-medium text-gray-600 mb-1">Total Paid</p>
              <p className="text-3xl font-bold text-[#6BA583]">${totalPaid.toLocaleString()}</p>
            </div>
            <div className="clay-inset bg-white/30 rounded-[16px] p-4">
              <p className="text-sm font-medium text-gray-600 mb-1">Outstanding</p>
              <p className={`text-3xl font-bold ${totalOutstanding > 0 ? 'text-[#E06B8F]' : 'text-[#6BA583]'}`}>
                ${totalOutstanding.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Projects */}
      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Briefcase className="w-6 h-6" />
          Projects ({projects.length})
        </h2>
        <div className="grid gap-4">
          {projects.length > 0 ? (
            projects.map(project => (
              <Link
                key={project.id}
                to={`${createPageUrl('ProjectDetail')}?id=${project.id}`}
                className="clay-shadow-sm bg-white/80 rounded-[16px] p-4 hover:bg-[#D4E9F7] transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{project.project_name}</h3>
                    <p className="text-sm text-gray-600">{project.address}</p>
                    <span className="clay-shadow-sm bg-white rounded-[8px] px-2 py-1 text-xs font-semibold text-gray-700 inline-block mt-2">
                      {project.stage}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Contract Total</p>
                    <p className="text-xl font-bold text-gray-800">${(project.contract_total || 0).toLocaleString()}</p>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-gray-600 text-center py-4">No projects yet</p>
          )}
        </div>
      </div>

      {/* Recent Invoices */}
      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FileText className="w-6 h-6" />
          Invoices ({invoices.length})
        </h2>
        <div className="grid gap-3">
          {invoices.slice(0, 5).map(invoice => {
            const remaining = (invoice.amount || 0) - (invoice.paid_amount || 0);
            return (
              <Link
                key={invoice.id}
                to={`${createPageUrl('InvoiceDetail')}?id=${invoice.id}`}
                className="clay-shadow-sm bg-white/80 rounded-[14px] p-4 hover:bg-[#FFE8F0] transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-800">Invoice #{invoice.invoice_number}</p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(invoice.invoice_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-800">${invoice.amount.toLocaleString()}</p>
                    <p className={`text-sm font-semibold ${remaining > 0 ? 'text-[#E06B8F]' : 'text-[#6BA583]'}`}>
                      {remaining > 0 ? `$${remaining.toLocaleString()} due` : 'Paid'}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
          {invoices.length === 0 && (
            <p className="text-gray-600 text-center py-4">No invoices yet</p>
          )}
        </div>
      </div>

      {/* Communications */}
      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MessageSquare className="w-6 h-6" />
          Recent Communications ({communications.length})
        </h2>
        <div className="space-y-3">
          {communications.slice(0, 5).map(comm => (
            <div key={comm.id} className="clay-shadow-sm bg-white/80 rounded-[14px] p-4">
              <div className="flex justify-between items-start mb-2">
                <span className="clay-shadow-sm bg-[#E5DEFF] rounded-[8px] px-2 py-1 text-xs font-semibold text-gray-700">
                  {comm.type}
                </span>
                <p className="text-xs text-gray-600">
                  {format(new Date(comm.timestamp), 'MMM d, yyyy h:mm a')}
                </p>
              </div>
              <p className="text-sm text-gray-700">{comm.summary}</p>
            </div>
          ))}
          {communications.length === 0 && (
            <p className="text-gray-600 text-center py-4">No communications logged</p>
          )}
        </div>
      </div>

      {/* Notes */}
      {client.notes && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Notes</h2>
          <p className="text-gray-700 clay-inset bg-white/30 rounded-[16px] p-4">
            {client.notes}
          </p>
        </div>
      )}
    </div>
  );
}
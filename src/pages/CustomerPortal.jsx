import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Building2, FileText, DollarSign, Calendar, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";

export default function CustomerPortalPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(user => setCurrentUser(user)).catch(() => setCurrentUser(null));
  }, []);

  const { data: client } = useQuery({
    queryKey: ['myClient', currentUser?.email],
    queryFn: async () => {
      if (!currentUser?.email) return null;
      const clients = await base44.entities.Client.list();
      return clients.find(c => c.email === currentUser.email);
    },
    enabled: !!currentUser,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['myProjects', client?.id],
    queryFn: async () => {
      if (!client?.id) return [];
      const allProjects = await base44.entities.Project.list();
      return allProjects.filter(p => p.client_id === client.id);
    },
    enabled: !!client,
    initialData: [],
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['myInvoices', client?.id],
    queryFn: async () => {
      if (!client?.id) return [];
      const allInvoices = await base44.entities.Invoice.list();
      return allInvoices.filter(inv => inv.client_id === client.id);
    },
    enabled: !!client,
    initialData: [],
  });

  const { data: changeOrders = [] } = useQuery({
    queryKey: ['myChangeOrders', projects],
    queryFn: async () => {
      if (projects.length === 0) return [];
      const allChangeOrders = await base44.entities.ChangeOrder.list();
      const projectIds = projects.map(p => p.id);
      return allChangeOrders.filter(co => projectIds.includes(co.project_id) && co.status === 'Pending');
    },
    enabled: projects.length > 0,
    initialData: [],
  });

  const approveChangeOrderMutation = useMutation({
    mutationFn: ({ id, approved }) => {
      return base44.entities.ChangeOrder.update(id, {
        client_approved: approved,
        approval_date: new Date().toISOString().split('T')[0],
        status: approved ? 'Approved' : 'Rejected'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myChangeOrders'] });
    },
  });

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAF8FF] via-[#F9FAFB] to-[#F0F9FF] p-6 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAF8FF] via-[#F9FAFB] to-[#F0F9FF] p-6">
        <div className="clay-shadow bg-white/60 rounded-[28px] p-8 max-w-2xl mx-auto text-center">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome to Your Portal</h1>
          <p className="text-gray-600">
            Your account is not linked to a client profile. Please contact us to set up your portal access.
          </p>
        </div>
      </div>
    );
  }

  const totalOutstanding = invoices
    .filter(inv => (inv.amount || 0) > (inv.paid_amount || 0))
    .reduce((sum, inv) => sum + ((inv.amount || 0) - (inv.paid_amount || 0)), 0);

  return (
    <div className="space-y-6">
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">
          Welcome, {client.client_type === 'Company' ? client.company_name : client.contact_name}
        </h1>
        <p className="text-sm sm:text-base text-gray-600">Your project dashboard</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Active Projects</p>
          <p className="text-4xl font-bold text-gray-800">
            {projects.filter(p => !['Closed', 'Paid'].includes(p.stage)).length}
          </p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Outstanding</p>
          <p className="text-4xl font-bold text-[#E06B8F]">${totalOutstanding.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#FFF4D6] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Pending Approvals</p>
          <p className="text-4xl font-bold text-gray-800">{changeOrders.length}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Completed</p>
          <p className="text-4xl font-bold text-[#6BA583]">
            {projects.filter(p => ['Closed', 'Paid'].includes(p.stage)).length}
          </p>
        </div>
      </div>

      {changeOrders.length > 0 && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Pending Change Order Approvals</h2>
          <div className="space-y-3">
            {changeOrders.map((co) => {
              const project = projects.find(p => p.id === co.project_id);
              return (
                <div key={co.id} className="clay-inset bg-[#FFF4D6] rounded-[16px] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-gray-800 mb-1">{co.description}</h3>
                      <p className="text-sm text-gray-600 mb-2">Project: {project?.project_name}</p>
                      <p className="text-2xl font-bold text-gray-800">${co.amount.toLocaleString()}</p>
                      {co.schedule_impact_days && (
                        <p className="text-xs text-gray-600 mt-1">
                          Schedule Impact: +{co.schedule_impact_days} days
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => approveChangeOrderMutation.mutate({ id: co.id, approved: true })}
                        disabled={approveChangeOrderMutation.isPending}
                        className="clay-button rounded-[12px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        onClick={() => approveChangeOrderMutation.mutate({ id: co.id, approved: false })}
                        disabled={approveChangeOrderMutation.isPending}
                        className="clay-button rounded-[12px] border-0 bg-[#FFE8F0] hover:bg-[#EED8E0] text-gray-800"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Your Projects</h2>
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="clay-inset bg-white/30 rounded-[16px] p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800 mb-1">{project.project_name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{project.address}</p>
                  <div className="flex gap-2 flex-wrap">
                    <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-3 py-1 text-xs font-semibold text-gray-700">
                      {project.stage}
                    </span>
                    {project.status_color && (
                      <span 
                        className={`clay-shadow-sm rounded-[10px] px-3 py-1 text-xs font-semibold ${
                          project.status_color === 'Green' ? 'bg-[#D4F4DD] text-[#6BA583]' :
                          project.status_color === 'Yellow' ? 'bg-[#FFF4D6] text-gray-700' :
                          'bg-[#FFE8F0] text-[#E06B8F]'
                        }`}
                      >
                        {project.status_color}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-600 mb-1">Contract</p>
                  <p className="text-xl font-bold text-gray-800">${(project.contract_total || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Invoices</h2>
        <div className="space-y-3">
          {invoices.map((invoice) => {
            const remaining = (invoice.amount || 0) - (invoice.paid_amount || 0);
            const isPaid = remaining <= 0;
            
            return (
              <div
                key={invoice.id}
                className={`clay-inset rounded-[16px] p-4 ${
                  isPaid ? 'bg-[#D4F4DD]' : 'bg-[#FFE8F0]'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="clay-shadow-sm bg-white/80 rounded-[12px] p-2">
                      <FileText className="w-5 h-5 text-gray-700" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-800">Invoice #{invoice.invoice_number}</h3>
                      <p className="text-sm text-gray-600">
                        Due: {format(new Date(invoice.due_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <span className={`clay-shadow-sm rounded-[10px] px-3 py-1 text-sm font-semibold ${
                      isPaid ? 'bg-[#6BA583] text-white' : 'bg-white/80 text-gray-700'
                    }`}>
                      {isPaid ? 'Paid' : 'Outstanding'}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-600 mb-1">Amount Due</p>
                    <p className={`text-xl font-bold ${isPaid ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                      ${remaining.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
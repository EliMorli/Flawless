import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, FileText, CheckCircle, XCircle, Send, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function EstimatesPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const queryClient = useQueryClient();

  const { data: estimates = [] } = useQuery({
    queryKey: ['estimates'],
    queryFn: () => base44.entities.Estimate.list('-created_date'),
    initialData: [],
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: [],
  });

  const convertToProjectMutation = useMutation({
    mutationFn: async (estimate) => {
      const lead = leads.find(l => l.id === estimate.lead_id);
      
      const projectData = {
        project_name: estimate.title,
        client_id: estimate.client_id,
        sales_rep_email: estimate.sales_rep_email,
        stage: "Estimate",
        contract_total: estimate.total_amount,
        status_color: "Yellow"
      };

      const project = await base44.entities.Project.create(projectData);
      
      await base44.entities.Estimate.update(estimate.id, {
        status: "Converted",
        converted_to_project_id: project.id
      });

      if (lead) {
        await base44.entities.Lead.update(lead.id, { status: "Won" });
      }

      return project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['estimates'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });

  const filteredEstimates = filterStatus === 'all'
    ? estimates
    : estimates.filter(e => e.status === filterStatus);

  const statusCounts = {
    Draft: estimates.filter(e => e.status === 'Draft').length,
    Sent: estimates.filter(e => e.status === 'Sent').length,
    Approved: estimates.filter(e => e.status === 'Approved').length,
    Converted: estimates.filter(e => e.status === 'Converted').length,
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Draft': return '#FFF4D6';
      case 'Sent': return '#D4E9F7';
      case 'Approved': return '#D4F4DD';
      case 'Rejected': return '#FFE8F0';
      case 'Converted': return '#E5DEFF';
      default: return '#F0F0F0';
    }
  };

  return (
    <div className="space-y-6">
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Estimates</h1>
            <p className="text-sm sm:text-base text-gray-600">Create and manage project estimates</p>
          </div>
          <Link to={createPageUrl('EstimateBuilder')}>
            <Button className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12">
              <Plus className="w-5 h-5 mr-2" />
              New Estimate
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#FFF4D6] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Draft</p>
          <p className="text-4xl font-bold text-gray-800">{statusCounts.Draft}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Sent</p>
          <p className="text-4xl font-bold text-gray-800">{statusCounts.Sent}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Approved</p>
          <p className="text-4xl font-bold text-[#6BA583]">{statusCounts.Approved}</p>
        </div>
        <div className="clay-shadow bg-[#E5DEFF] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Converted</p>
          <p className="text-4xl font-bold text-gray-800">{statusCounts.Converted}</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'Draft', 'Sent', 'Approved', 'Converted'].map(status => (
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

      <div className="grid gap-4">
        {filteredEstimates.map((estimate) => (
          <div
            key={estimate.id}
            className="clay-shadow rounded-[20px] p-6"
            style={{ backgroundColor: getStatusColor(estimate.status) }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="clay-shadow-sm bg-white/80 rounded-[14px] p-2.5">
                    <FileText className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{estimate.title}</h3>
                    <p className="text-sm text-gray-600">#{estimate.estimate_number}</p>
                  </div>
                  <span className={`clay-shadow-sm rounded-[12px] px-3 py-1 text-sm font-semibold ${
                    estimate.status === 'Approved' ? 'bg-[#6BA583] text-white' :
                    estimate.status === 'Converted' ? 'bg-[#5B9BD5] text-white' :
                    'bg-white/80 text-gray-700'
                  }`}>
                    {estimate.status}
                  </span>
                </div>

                <div className="clay-inset bg-white/30 rounded-[16px] p-4 mb-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-1">Total Amount</p>
                      <p className="text-xl font-bold text-gray-800">${estimate.total_amount.toLocaleString()}</p>
                    </div>
                    {estimate.sent_date && (
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">Sent Date</p>
                        <p className="text-sm font-semibold text-gray-800">
                          {format(new Date(estimate.sent_date), 'MMM d, yyyy')}
                        </p>
                      </div>
                    )}
                    {estimate.valid_until && (
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">Valid Until</p>
                        <p className="text-sm font-semibold text-gray-800">
                          {format(new Date(estimate.valid_until), 'MMM d, yyyy')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link to={`${createPageUrl('EstimateBuilder')}?id=${estimate.id}`}>
                    <Button className="clay-button rounded-[12px] border-0 bg-white/80 hover:bg-white text-sm">
                      Edit
                    </Button>
                  </Link>
                  {estimate.status === 'Approved' && !estimate.converted_to_project_id && (
                    <Button
                      onClick={() => convertToProjectMutation.mutate(estimate)}
                      disabled={convertToProjectMutation.isPending}
                      className="clay-button rounded-[12px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 text-sm"
                    >
                      <ArrowRight className="w-4 h-4 mr-2" />
                      Convert to Project
                    </Button>
                  )}
                  {estimate.converted_to_project_id && (
                    <Link to={`${createPageUrl('ProjectDetail')}?id=${estimate.converted_to_project_id}`}>
                      <Button className="clay-button rounded-[12px] border-0 bg-[#E5DEFF] hover:bg-[#D5CEEF] text-sm">
                        View Project
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
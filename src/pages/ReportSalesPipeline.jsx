import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, User } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportSalesPipeline() {
  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const pipelineData = useMemo(() => {
    const stages = {
      'New': { count: 0, value: 0 },
      'Contacted': { count: 0, value: 0 },
      'Estimate Sent': { count: 0, value: 0 },
      'Won': { count: 0, value: 0 },
      'Lost': { count: 0, value: 0 },
    };

    leads.forEach(lead => {
      const status = lead.status || 'New';
      if (stages[status]) {
        stages[status].count++;
        stages[status].value += lead.estimated_value || 0;
      }
    });

    return Object.entries(stages).map(([stage, data]) => ({
      stage,
      count: data.count,
      value: data.value,
    }));
  }, [leads]);

  const salesRepData = useMemo(() => {
    const reps = {};

    leads.forEach(lead => {
      const rep = lead.sales_rep_email || 'Unassigned';
      if (!reps[rep]) {
        reps[rep] = {
          name: rep,
          totalLeads: 0,
          won: 0,
          lost: 0,
          pending: 0,
          wonValue: 0,
        };
      }

      reps[rep].totalLeads++;

      if (lead.status === 'Won') {
        reps[rep].won++;
        reps[rep].wonValue += lead.estimated_value || 0;
      } else if (lead.status === 'Lost') {
        reps[rep].lost++;
      } else {
        reps[rep].pending++;
      }
    });

    return Object.values(reps)
      .map(rep => ({
        ...rep,
        conversionRate: rep.totalLeads > 0 ? (rep.won / rep.totalLeads) * 100 : 0,
      }))
      .sort((a, b) => b.wonValue - a.wonValue);
  }, [leads]);

  const totalPipelineValue = pipelineData.reduce((sum, stage) => sum + stage.value, 0);
  const totalActiveLeads = pipelineData
    .filter(s => !['Won', 'Lost'].includes(s.stage))
    .reduce((sum, stage) => sum + stage.count, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Sales Pipeline</h1>
            <p className="text-sm sm:text-base text-gray-600">Track leads through the sales process</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Pipeline Value</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totalPipelineValue.toLocaleString()}</p>
        </div>

        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Active Leads</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{totalActiveLeads}</p>
        </div>

        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Won</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">
            {pipelineData.find(s => s.stage === 'Won')?.count || 0}
          </p>
        </div>

        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Lost</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#E06B8F]">
            {pipelineData.find(s => s.stage === 'Lost')?.count || 0}
          </p>
        </div>
      </div>

      {/* Pipeline Chart */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Pipeline by Stage</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={pipelineData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#D4E9F7" name="Lead Count" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pipeline Stages */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Stage Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {pipelineData.map((stage, index) => (
            <div key={index} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4 text-center">
              <h3 className="text-base font-bold text-gray-800 mb-2">{stage.stage}</h3>
              <p className="text-3xl font-bold text-gray-800 mb-1">{stage.count}</p>
              <p className="text-sm text-gray-600">leads</p>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-600 mb-1">Total Value</p>
                <p className="text-lg font-bold text-[#6BA583]">${stage.value.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sales Rep Performance */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Sales Rep Performance</h2>
        <div className="space-y-3">
          {salesRepData.map((rep, index) => (
            <div key={index} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-start gap-3">
                  <div className="clay-shadow-sm bg-white/90 rounded-[12px] p-2">
                    <User className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-800 mb-1">{rep.name}</h3>
                    <p className="text-sm text-gray-600">{rep.totalLeads} total leads</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600 mb-1">Conversion</p>
                  <p className="text-2xl font-bold text-[#6BA583]">{rep.conversionRate.toFixed(1)}%</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                <div className="clay-inset bg-white/30 rounded-[12px] p-2 text-center">
                  <p className="text-gray-600 text-xs mb-1">Won</p>
                  <p className="font-bold text-[#6BA583] text-lg">{rep.won}</p>
                </div>
                <div className="clay-inset bg-white/30 rounded-[12px] p-2 text-center">
                  <p className="text-gray-600 text-xs mb-1">Lost</p>
                  <p className="font-bold text-[#E06B8F] text-lg">{rep.lost}</p>
                </div>
                <div className="clay-inset bg-white/30 rounded-[12px] p-2 text-center">
                  <p className="text-gray-600 text-xs mb-1">Pending</p>
                  <p className="font-bold text-gray-800 text-lg">{rep.pending}</p>
                </div>
              </div>

              <div className="text-sm">
                <p className="text-gray-600 text-xs">Won Value</p>
                <p className="font-bold text-[#6BA583] text-lg">${rep.wonValue.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
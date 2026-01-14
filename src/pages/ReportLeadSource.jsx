import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, TrendingUp } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportLeadSource() {
  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: [],
  });

  const leadSourceData = useMemo(() => {
    const sources = {};

    leads.forEach(lead => {
      const source = lead.lead_source || 'Unknown';
      if (!sources[source]) {
        sources[source] = {
          total: 0,
          won: 0,
          lost: 0,
          pending: 0,
          totalValue: 0,
          wonValue: 0,
        };
      }

      sources[source].total++;
      sources[source].totalValue += lead.estimated_value || 0;

      if (lead.status === 'Won') {
        sources[source].won++;
        sources[source].wonValue += lead.estimated_value || 0;
      } else if (lead.status === 'Lost') {
        sources[source].lost++;
      } else {
        sources[source].pending++;
      }
    });

    return Object.entries(sources).map(([source, data]) => ({
      source,
      ...data,
      conversionRate: data.total > 0 ? (data.won / data.total) * 100 : 0,
    })).sort((a, b) => b.total - a.total);
  }, [leads]);

  const totalLeads = leads.length;
  const totalWon = leads.filter(l => l.status === 'Won').length;
  const overallConversion = totalLeads > 0 ? (totalWon / totalLeads) * 100 : 0;

  const pieData = leadSourceData.map(item => ({
    name: item.source,
    value: item.total,
  }));

  const COLORS = ['#E5DEFF', '#D4E9F7', '#FFE5D9', '#D4F4DD', '#FFE8F0', '#FFF4D6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Lead Source Performance</h1>
            <p className="text-sm sm:text-base text-gray-600">Analyze lead quality and conversion by source</p>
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
          <p className="text-sm font-medium text-gray-600 mb-2">Total Leads</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{totalLeads}</p>
        </div>

        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Won Leads</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">{totalWon}</p>
        </div>

        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[12px] p-1.5">
              <TrendingUp className="w-4 h-4 text-gray-700" />
            </div>
            <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{overallConversion.toFixed(1)}%</p>
        </div>

        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-sm font-medium text-gray-600 mb-2">Lead Sources</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{leadSourceData.length}</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Leads by Source */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Leads by Source</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Conversion Rate by Source */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Conversion Rate by Source</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={leadSourceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="source" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
              <Legend />
              <Bar dataKey="conversionRate" fill="#6BA583" name="Conversion Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Source Details */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Source Breakdown</h2>
        <div className="space-y-3">
          {leadSourceData.map((source, index) => (
            <div key={index} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">{source.source}</h3>
                  <p className="text-sm text-gray-600">{source.total} total leads</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600 mb-1">Conversion Rate</p>
                  <p className="text-2xl font-bold text-[#6BA583]">{source.conversionRate.toFixed(1)}%</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="clay-inset bg-white/30 rounded-[12px] p-2 text-center">
                  <p className="text-gray-600 text-xs mb-1">Won</p>
                  <p className="font-bold text-[#6BA583] text-lg">{source.won}</p>
                </div>
                <div className="clay-inset bg-white/30 rounded-[12px] p-2 text-center">
                  <p className="text-gray-600 text-xs mb-1">Lost</p>
                  <p className="font-bold text-[#E06B8F] text-lg">{source.lost}</p>
                </div>
                <div className="clay-inset bg-white/30 rounded-[12px] p-2 text-center">
                  <p className="text-gray-600 text-xs mb-1">Pending</p>
                  <p className="font-bold text-gray-800 text-lg">{source.pending}</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-600 text-xs">Total Est. Value</p>
                  <p className="font-semibold text-gray-800">${source.totalValue.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-xs">Won Value</p>
                  <p className="font-semibold text-[#6BA583]">${source.wonValue.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
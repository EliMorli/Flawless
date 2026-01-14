import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download, User } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ReportRevenueByClient() {
  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: [],
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const revenueData = useMemo(() => {
    const clientRevenue = {};

    clients.forEach(client => {
      clientRevenue[client.id] = {
        name: client.contact_name || client.company_name || 'Unknown',
        totalInvoiced: 0,
        totalCollected: 0,
        projectCount: 0,
      };
    });

    invoices.forEach(inv => {
      if (clientRevenue[inv.client_id]) {
        clientRevenue[inv.client_id].totalInvoiced += inv.amount || 0;
        clientRevenue[inv.client_id].totalCollected += inv.paid_amount || 0;
      }
    });

    projects.forEach(proj => {
      if (clientRevenue[proj.client_id]) {
        clientRevenue[proj.client_id].projectCount++;
      }
    });

    return Object.values(clientRevenue)
      .filter(client => client.totalInvoiced > 0)
      .sort((a, b) => b.totalCollected - a.totalCollected);
  }, [invoices, clients, projects]);

  const topClients = revenueData.slice(0, 10);

  const totalRevenue = revenueData.reduce((sum, client) => sum + client.totalCollected, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Revenue by Client</h1>
            <p className="text-sm sm:text-base text-gray-600">Analyze revenue contribution by client</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6 text-center">
        <p className="text-lg font-medium text-gray-600 mb-2">Total Revenue from Clients</p>
        <p className="text-5xl font-bold text-gray-800">${totalRevenue.toLocaleString()}</p>
        <p className="text-sm text-gray-600 mt-2">{revenueData.length} active clients</p>
      </div>

      {/* Top 10 Clients Chart */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Top 10 Clients by Revenue</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={topClients} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 10 }} />
            <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
            <Legend />
            <Bar dataKey="totalCollected" fill="#6BA583" name="Revenue Collected" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Client List */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">All Clients</h2>
        <div className="space-y-3">
          {revenueData.map((client, index) => (
            <div key={index} className="clay-button bg-[#F9FAFB] rounded-[14px] p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="clay-shadow-sm bg-white/90 rounded-[12px] p-2">
                    <User className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-800 mb-1">{client.name}</h3>
                    <p className="text-sm text-gray-600">{client.projectCount} projects</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-600 mb-1">Revenue Collected</p>
                  <p className="text-2xl font-bold text-[#6BA583]">${client.totalCollected.toLocaleString()}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Total Invoiced: ${client.totalInvoiced.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
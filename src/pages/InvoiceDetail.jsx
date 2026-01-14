import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, FileText, Calendar, DollarSign, CheckCircle, AlertCircle, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format, differenceInDays } from "date-fns";

export default function InvoiceDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const invoiceId = urlParams.get('id');
  const [isEditing, setIsEditing] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const queryClient = useQueryClient();

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', invoiceId],
    queryFn: async () => {
      const invoices = await base44.entities.Invoice.list();
      return invoices.find(inv => inv.id === invoiceId);
    },
    enabled: !!invoiceId,
  });

  const { data: project } = useQuery({
    queryKey: ['project', invoice?.project_id],
    queryFn: async () => {
      if (!invoice?.project_id) return null;
      const projects = await base44.entities.Project.list();
      return projects.find(p => p.id === invoice.project_id);
    },
    enabled: !!invoice?.project_id,
  });

  const { data: client } = useQuery({
    queryKey: ['client', invoice?.client_id],
    queryFn: async () => {
      if (!invoice?.client_id) return null;
      const clients = await base44.entities.Client.list();
      return clients.find(c => c.id === invoice.client_id);
    },
    enabled: !!invoice?.client_id,
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Invoice.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoice', invoiceId] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setIsEditing(false);
      setPaymentAmount('');
    },
  });

  if (isLoading || !invoice) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl font-semibold text-gray-600">Loading invoice...</div>
      </div>
    );
  }

  const remaining = (invoice.amount || 0) - (invoice.paid_amount || 0);
  const isPaid = remaining <= 0;
  const isOverdue = !isPaid && invoice.due_date && differenceInDays(new Date(), new Date(invoice.due_date)) > 0;

  const handleRecordPayment = () => {
    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) return;

    const newPaidAmount = (invoice.paid_amount || 0) + amount;
    const isFullyPaid = newPaidAmount >= invoice.amount;

    updateInvoiceMutation.mutate({
      id: invoice.id,
      data: {
        ...invoice,
        paid_amount: newPaidAmount,
        paid_date: isFullyPaid ? new Date().toISOString().split('T')[0] : invoice.paid_date,
        partial_payment: !isFullyPaid,
      },
    });
  };

  const clientName = client?.client_type === 'Company' ? client.company_name : client?.contact_name || 'N/A';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <Link 
          to={createPageUrl('Invoices')}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Invoices
        </Link>

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="clay-shadow-sm bg-[#FFE8F0] rounded-[20px] p-4">
              <FileText className="w-8 h-8 text-gray-700" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">Invoice #{invoice.invoice_number}</h1>
              <p className="text-gray-600 mt-1">
                Issued: {format(new Date(invoice.invoice_date), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span 
              className={`clay-shadow-sm rounded-[14px] px-4 py-2 text-sm font-semibold inline-flex items-center gap-2 ${
                isPaid ? 'bg-[#6BA583] text-white' :
                isOverdue ? 'bg-[#E06B8F] text-white' :
                'bg-[#FFF4D6] text-gray-700'
              }`}
            >
              {isPaid ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Paid
                </>
              ) : isOverdue ? (
                <>
                  <AlertCircle className="w-4 h-4" />
                  Overdue
                </>
              ) : (
                'Open'
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Invoice Details Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Client Information */}
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Bill To</h2>
          <div className="space-y-2">
            <p className="text-lg font-semibold text-gray-800">{clientName}</p>
            {client?.email && <p className="text-gray-600">{client.email}</p>}
            {client?.phone && <p className="text-gray-600">{client.phone}</p>}
            {client?.billing_address && (
              <p className="text-gray-600 mt-3">{client.billing_address}</p>
            )}
          </div>
        </div>

        {/* Project Information */}
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Project</h2>
          {project ? (
            <div className="space-y-2">
              <Link 
                to={`${createPageUrl('ProjectDetail')}?id=${project.id}`}
                className="text-lg font-semibold text-blue-600 hover:text-blue-800 transition-colors"
              >
                {project.project_name}
              </Link>
              {project.address && <p className="text-gray-600">{project.address}</p>}
              {project.city && project.zip && (
                <p className="text-gray-600">{project.city}, {project.zip}</p>
              )}
            </div>
          ) : (
            <p className="text-gray-600">No project linked</p>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Line Items</h2>
        {invoice.line_items && invoice.line_items.length > 0 ? (
          <div className="clay-inset bg-white/30 rounded-[18px] overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-white/50">
                  <th className="text-left p-4 font-semibold text-gray-700">Description</th>
                  <th className="text-right p-4 font-semibold text-gray-700">Qty</th>
                  <th className="text-right p-4 font-semibold text-gray-700">Unit Price</th>
                  <th className="text-right p-4 font-semibold text-gray-700">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.line_items.map((item, idx) => (
                  <tr key={idx} className="border-t border-gray-200">
                    <td className="p-4 text-gray-700">{item.description}</td>
                    <td className="p-4 text-right text-gray-700">{item.quantity}</td>
                    <td className="p-4 text-right text-gray-700">${item.unit_price.toLocaleString()}</td>
                    <td className="p-4 text-right font-semibold text-gray-800">${item.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="clay-inset bg-white/30 rounded-[18px] p-6 text-center text-gray-600">
            No line items specified
          </div>
        )}
      </div>

      {/* Payment Information */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="clay-shadow bg-[#D4E9F7] rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Details</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Invoice Total:</span>
              <span className="text-2xl font-bold text-gray-800">${invoice.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Amount Paid:</span>
              <span className="text-xl font-semibold text-[#6BA583]">${(invoice.paid_amount || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-gray-300">
              <span className="font-semibold text-gray-700">Amount Due:</span>
              <span className={`text-2xl font-bold ${remaining > 0 ? 'text-[#E06B8F]' : 'text-[#6BA583]'}`}>
                ${remaining.toLocaleString()}
              </span>
            </div>
            {invoice.payment_method && (
              <div className="pt-4">
                <span className="clay-shadow-sm bg-white/80 rounded-[12px] px-3 py-2 text-sm font-semibold text-gray-700">
                  Payment Method: {invoice.payment_method}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="clay-shadow bg-[#FFE8F0] rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Due Date</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Payment Due</p>
                <p className="text-2xl font-bold text-gray-800">
                  {format(new Date(invoice.due_date), 'MMMM d, yyyy')}
                </p>
              </div>
            </div>
            {isOverdue && (
              <div className="clay-shadow-sm bg-white/80 rounded-[14px] p-4">
                <p className="text-sm font-semibold text-[#E06B8F]">
                  {differenceInDays(new Date(), new Date(invoice.due_date))} days overdue
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Payment Section */}
      {!isPaid && (
        <div className="clay-shadow bg-[#D4F4DD] rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Record Payment</h2>
          <div className="flex gap-4">
            <Input
              type="number"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Enter payment amount"
              className="clay-inset rounded-[16px] border-0 bg-white/50 flex-1"
            />
            <Button
              onClick={handleRecordPayment}
              disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
              className="clay-button rounded-[16px] border-0 bg-[#6BA583] hover:bg-[#5A9573] text-white font-semibold px-8"
            >
              Record Payment
            </Button>
          </div>
        </div>
      )}

      {/* Notes */}
      {invoice.notes && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Notes</h2>
          <p className="text-gray-700 clay-inset bg-white/30 rounded-[16px] p-4">
            {invoice.notes}
          </p>
        </div>
      )}
    </div>
  );
}
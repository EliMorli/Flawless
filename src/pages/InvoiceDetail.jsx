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
      <div>
        <Link
          to={createPageUrl('Invoices')}
          className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Invoices
        </Link>

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
              <FileText className="w-6 h-6 text-gray-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Invoice #{invoice.invoice_number}</h1>
              <p className="text-sm text-gray-500 mt-1">
                Issued: {format(new Date(invoice.invoice_date), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1.5 text-sm font-medium rounded-lg inline-flex items-center gap-2 ${
              isPaid ? 'bg-green-100 text-green-700' :
              isOverdue ? 'bg-red-100 text-red-700' :
              'bg-yellow-100 text-yellow-700'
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

      {/* Invoice Details Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Client Information */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Bill To</h2>
          <div className="space-y-2">
            <p className="font-medium text-gray-900">{clientName}</p>
            {client?.email && <p className="text-sm text-gray-500">{client.email}</p>}
            {client?.phone && <p className="text-sm text-gray-500">{client.phone}</p>}
            {client?.billing_address && (
              <p className="text-sm text-gray-500 mt-3">{client.billing_address}</p>
            )}
          </div>
        </div>

        {/* Project Information */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Project</h2>
          {project ? (
            <div className="space-y-2">
              <Link
                to={`${createPageUrl('ProjectDetail')}?id=${project.id}`}
                className="font-medium text-blue-600 hover:text-blue-800 transition-colors"
              >
                {project.project_name}
              </Link>
              {project.address && <p className="text-sm text-gray-500">{project.address}</p>}
              {project.city && project.zip && (
                <p className="text-sm text-gray-500">{project.city}, {project.zip}</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No project linked</p>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Line Items</h2>
        {invoice.line_items && invoice.line_items.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left p-3 text-sm font-medium text-gray-600">Description</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-600">Qty</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-600">Unit Price</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-600">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.line_items.map((item, idx) => (
                  <tr key={idx} className="border-t border-gray-200">
                    <td className="p-3 text-sm text-gray-900">{item.description}</td>
                    <td className="p-3 text-right text-sm text-gray-900">{item.quantity}</td>
                    <td className="p-3 text-right text-sm text-gray-900">${item.unit_price.toLocaleString()}</td>
                    <td className="p-3 text-right text-sm font-medium text-gray-900">${item.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-gray-50 rounded-lg p-6 text-center text-sm text-gray-500">
            No line items specified
          </div>
        )}
      </div>

      {/* Payment Information */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Details</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Invoice Total:</span>
              <span className="text-xl font-bold text-gray-900">${invoice.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Amount Paid:</span>
              <span className="text-lg font-semibold text-green-600">${(invoice.paid_amount || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <span className="text-sm font-medium text-gray-700">Amount Due:</span>
              <span className={`text-xl font-bold ${remaining > 0 ? 'text-red-600' : 'text-green-600'}`}>
                ${remaining.toLocaleString()}
              </span>
            </div>
            {invoice.payment_method && (
              <div className="pt-4">
                <span className="bg-gray-100 rounded-md px-3 py-1.5 text-sm text-gray-700">
                  Payment Method: {invoice.payment_method}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Due Date</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Payment Due</p>
                <p className="text-xl font-bold text-gray-900">
                  {format(new Date(invoice.due_date), 'MMMM d, yyyy')}
                </p>
              </div>
            </div>
            {isOverdue && (
              <div className="bg-red-50 rounded-lg p-3">
                <p className="text-sm font-medium text-red-600">
                  {differenceInDays(new Date(), new Date(invoice.due_date))} days overdue
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Record Payment Section */}
      {!isPaid && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Record Payment</h2>
          <div className="flex gap-4">
            <Input
              type="number"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="Enter payment amount"
              className="flex-1"
            />
            <Button
              onClick={handleRecordPayment}
              disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
              className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-6"
            >
              Record Payment
            </Button>
          </div>
        </div>
      )}

      {/* Notes */}
      {invoice.notes && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Notes</h2>
          <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-4">
            {invoice.notes}
          </p>
        </div>
      )}
    </div>
  );
}
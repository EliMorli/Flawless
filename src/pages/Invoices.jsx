import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Calendar, AlertCircle, CheckCircle } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import InvoiceForm from "../components/forms/InvoiceForm";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function InvoicesPage() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list('-invoice_date'),
    initialData: [],
  });

  const createInvoiceMutation = useMutation({
    mutationFn: (invoiceData) => base44.entities.Invoice.create(invoiceData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setShowForm(false);
    },
  });

  const getInvoiceStatus = (invoice) => {
    const remaining = (invoice.amount || 0) - (invoice.paid_amount || 0);
    if (remaining <= 0) return 'Paid';
    
    const dueDate = new Date(invoice.due_date);
    const today = new Date();
    const daysPastDue = differenceInDays(today, dueDate);
    
    if (daysPastDue > 0) return 'Overdue';
    return 'Open';
  };

  const invoicesWithStatus = invoices.map(inv => ({
    ...inv,
    status: getInvoiceStatus(inv),
    remaining: (inv.amount || 0) - (inv.paid_amount || 0),
  }));

  const filteredInvoices = filterStatus === 'all'
    ? invoicesWithStatus
    : invoicesWithStatus.filter(inv => inv.status === filterStatus);

  const totalOpen = invoicesWithStatus
    .filter(inv => inv.status !== 'Paid')
    .reduce((sum, inv) => sum + inv.remaining, 0);

  const totalOverdue = invoicesWithStatus
    .filter(inv => inv.status === 'Overdue')
    .reduce((sum, inv) => sum + inv.remaining, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-sm text-gray-500 mt-1">Track billing and receivables</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-4 h-10"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Invoice
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Total Invoices</p>
          <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Open AR</p>
          <p className="text-2xl font-bold text-gray-900">${totalOpen.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Overdue</p>
          <p className="text-2xl font-bold text-red-600">${totalOverdue.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500 mb-1">Paid This Month</p>
          <p className="text-2xl font-bold text-green-600">
            ${invoicesWithStatus
              .filter(inv => inv.status === 'Paid' && inv.paid_date)
              .reduce((sum, inv) => sum + (inv.paid_amount || 0), 0)
              .toLocaleString()
            }
          </p>
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'Open', 'Overdue', 'Paid'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
              filterStatus === status
                ? 'bg-green-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {status === 'all' ? 'All' : status} (
              {status === 'all'
                ? invoices.length
                : invoicesWithStatus.filter(inv => inv.status === status).length
              }
            )
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <InvoiceForm
          onSubmit={(data) => createInvoiceMutation.mutate(data)}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Invoices List */}
      <div className="grid gap-4">
        {filteredInvoices.map((invoice) => (
          <Link
            key={invoice.id}
            to={`${createPageUrl('InvoiceDetail')}?id=${invoice.id}`}
            className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 hover:shadow-md transition-shadow block"
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex-1 w-full">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Invoice #{invoice.invoice_number}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {format(new Date(invoice.invoice_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-md flex items-center gap-1 ${
                      invoice.status === 'Paid' ? 'bg-green-100 text-green-700' :
                      invoice.status === 'Overdue' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {invoice.status === 'Paid' && <CheckCircle className="w-3 h-3" />}
                    {invoice.status === 'Overdue' && <AlertCircle className="w-3 h-3" />}
                    {invoice.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Invoice Amount</p>
                    <p className="text-lg font-semibold text-gray-900">
                      ${invoice.amount.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Paid</p>
                    <p className="text-lg font-semibold text-green-600">
                      ${(invoice.paid_amount || 0).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Remaining</p>
                    <p className={`text-lg font-semibold ${invoice.remaining > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      ${invoice.remaining.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right w-full sm:w-auto">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Due Date</p>
                    <p className="text-sm font-medium text-gray-900">
                      {format(new Date(invoice.due_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                {invoice.status === 'Overdue' && (
                  <p className="text-xs text-red-600 font-medium">
                    {differenceInDays(new Date(), new Date(invoice.due_date))} days overdue
                  </p>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
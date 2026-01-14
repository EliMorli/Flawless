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
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Invoices</h1>
            <p className="text-sm sm:text-base text-gray-600">Track billing and receivables</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="clay-button rounded-[18px] border-0 bg-[#FFE8F0] hover:bg-[#EED8E0] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Invoice
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total Invoices</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{invoices.length}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Open AR</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">${totalOpen.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Overdue</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#E06B8F]">${totalOverdue.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Paid This Month</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">
            ${invoicesWithStatus
              .filter(inv => inv.status === 'Paid' && inv.paid_date)
              .reduce((sum, inv) => sum + (inv.paid_amount || 0), 0)
              .toLocaleString()
            }
          </p>
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {['all', 'Open', 'Overdue', 'Paid'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
              filterStatus === status ? 'bg-[#E5DEFF]' : 'bg-white/60'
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
        {filteredInvoices.map((invoice) => {
          const statusColor = 
            invoice.status === 'Paid' ? '#D4F4DD' :
            invoice.status === 'Overdue' ? '#FFE8F0' :
            '#FFF4D6';

          return (
            <Link
              key={invoice.id}
              to={`${createPageUrl('InvoiceDetail')}?id=${invoice.id}`}
              className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01] block"
              style={{ backgroundColor: statusColor }}
            >
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex-1 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="clay-shadow-sm bg-white/80 rounded-[12px] sm:rounded-[14px] p-2 sm:p-2.5 flex-shrink-0">
                        <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-gray-800 break-words">
                          Invoice #{invoice.invoice_number}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600">
                          {format(new Date(invoice.invoice_date), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <span 
                      className={`clay-shadow-sm rounded-[10px] sm:rounded-[12px] px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold flex items-center gap-2 self-start sm:self-auto whitespace-nowrap ${
                        invoice.status === 'Paid' ? 'bg-[#6BA583] text-white' :
                        invoice.status === 'Overdue' ? 'bg-[#E06B8F] text-white' :
                        'bg-white/80 text-gray-700'
                      }`}
                    >
                      {invoice.status === 'Paid' && <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
                      {invoice.status === 'Overdue' && <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
                      {invoice.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 sm:gap-4 clay-inset bg-white/30 rounded-[14px] sm:rounded-[16px] p-3 sm:p-4">
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Invoice Amount</p>
                      <p className="text-base sm:text-xl font-bold text-gray-800">
                        ${invoice.amount.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Paid</p>
                      <p className="text-base sm:text-xl font-bold text-[#6BA583]">
                        ${(invoice.paid_amount || 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Remaining</p>
                      <p className={`text-base sm:text-xl font-bold ${invoice.remaining > 0 ? 'text-[#E06B8F]' : 'text-[#6BA583]'}`}>
                        ${invoice.remaining.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-left sm:text-right w-full sm:w-auto sm:ml-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600 flex-shrink-0" />
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600">Due Date</p>
                      <p className="text-xs sm:text-sm font-semibold text-gray-800">
                        {format(new Date(invoice.due_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  {invoice.status === 'Overdue' && (
                    <p className="text-[10px] sm:text-xs text-[#E06B8F] font-semibold clay-shadow-sm bg-white/80 rounded-[8px] sm:rounded-[10px] px-2 py-1 mt-2 inline-block">
                      {differenceInDays(new Date(), new Date(invoice.due_date))} days overdue
                    </p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
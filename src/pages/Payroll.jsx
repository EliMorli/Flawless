import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, User, Calendar, DollarSign, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import PayrollForm from "../components/forms/PayrollForm";

export default function PayrollPage() {
  const [showForm, setShowForm] = useState(false);
  const [filterPaid, setFilterPaid] = useState('all');
  const queryClient = useQueryClient();

  const { data: payrolls = [], isLoading } = useQuery({
    queryKey: ['payrolls'],
    queryFn: () => base44.entities.Payroll.list('-week_end'),
    initialData: [],
  });

  const createPayrollMutation = useMutation({
    mutationFn: (payrollData) => base44.entities.Payroll.create(payrollData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrolls'] });
      setShowForm(false);
    },
  });

  const filteredPayrolls = filterPaid === 'all'
    ? payrolls
    : payrolls.filter(p => filterPaid === 'paid' ? p.paid : !p.paid);

  const totalUnpaid = payrolls
    .filter(p => !p.paid)
    .reduce((sum, p) => sum + (p.gross_pay || 0), 0);

  const totalPaidThisMonth = payrolls
    .filter(p => p.paid && p.payment_date)
    .reduce((sum, p) => sum + (p.gross_pay || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Payroll</h1>
            <p className="text-sm sm:text-base text-gray-600">Track employee wages and payments</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Payroll Entry
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total Entries</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{payrolls.length}</p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Unpaid</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#E06B8F]">${totalUnpaid.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Paid This Month</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">${totalPaidThisMonth.toLocaleString()}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Avg Weekly</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">
            ${payrolls.length > 0 
              ? (payrolls.reduce((sum, p) => sum + (p.gross_pay || 0), 0) / payrolls.length).toFixed(0)
              : 0
            }
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'unpaid', 'paid'].map(status => (
          <button
            key={status}
            onClick={() => setFilterPaid(status)}
            className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold transition-all ${
              filterPaid === status ? 'bg-[#D4F4DD]' : 'bg-white/60'
            }`}
          >
            {status === 'all' ? 'All' : status === 'paid' ? 'Paid' : 'Unpaid'} (
              {status === 'all' 
                ? payrolls.length 
                : payrolls.filter(p => status === 'paid' ? p.paid : !p.paid).length
              }
            )
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <PayrollForm
          onSubmit={(data) => createPayrollMutation.mutate(data)}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Payroll List */}
      <div className="grid gap-4">
        {filteredPayrolls.map((payroll) => (
          <div
            key={payroll.id}
            className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
            style={{ backgroundColor: payroll.paid ? '#D4F4DD' : '#FFE8F0' }}
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex-1 w-full">
                <div className="flex items-start gap-2 sm:gap-3 mb-3">
                  <div className="clay-shadow-sm bg-white/80 rounded-[12px] sm:rounded-[14px] p-2 sm:p-2.5 flex-shrink-0">
                    <User className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-gray-800 break-all">{payroll.employee_email}</h3>
                    <p className="text-xs sm:text-sm text-gray-600">
                      {format(new Date(payroll.week_start), 'MMM d')} - {format(new Date(payroll.week_end), 'MMM d, yyyy')}
                    </p>
                    <span 
                      className={`clay-shadow-sm rounded-[10px] sm:rounded-[12px] px-2 sm:px-3 py-1 text-[10px] sm:text-sm font-semibold inline-flex items-center gap-1 sm:gap-2 mt-2 ${
                        payroll.paid ? 'bg-[#6BA583] text-white' : 'bg-white/80 text-gray-700'
                      }`}
                    >
                      {payroll.paid ? (
                        <>
                          <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                          Paid
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                          Unpaid
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:gap-4 clay-inset bg-white/30 rounded-[14px] sm:rounded-[16px] p-3 sm:p-4">
                  {payroll.hours && (
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Hours</p>
                      <p className="text-sm sm:text-base lg:text-lg font-bold text-gray-800">{payroll.hours}</p>
                    </div>
                  )}
                  {payroll.rate && (
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Rate</p>
                      <p className="text-sm sm:text-base lg:text-lg font-bold text-gray-800">${payroll.rate}/hr</p>
                    </div>
                  )}
                  <div>
                    <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Gross</p>
                    <p className="text-sm sm:text-base lg:text-lg font-bold text-gray-800">${payroll.gross_pay.toLocaleString()}</p>
                  </div>
                </div>

                {payroll.paid && payroll.payment_date && (
                  <div className="flex items-center gap-2 mt-3 text-xs sm:text-sm text-gray-600">
                    <Calendar className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    <span>Paid: {format(new Date(payroll.payment_date), 'MMM d, yyyy')}</span>
                  </div>
                )}

                {payroll.notes && (
                  <p className="text-xs sm:text-sm text-gray-600 mt-3 clay-inset bg-white/30 rounded-[12px] sm:rounded-[14px] p-3 break-words">
                    {payroll.notes}
                  </p>
                )}
              </div>

              <div className="text-left sm:text-right w-full sm:w-auto sm:ml-6">
                <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Total Amount</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-800">
                  ${payroll.gross_pay.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
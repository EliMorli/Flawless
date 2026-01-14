import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, User, Star, AlertCircle, CheckCircle, Phone, Mail } from "lucide-react";
import { format, differenceInDays } from "date-fns";

export default function SubcontractorsPage() {
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    specialty: "Electrical",
    license_number: "",
    license_expiry: "",
    insurance_company: "",
    insurance_policy_number: "",
    insurance_expiry: "",
    insurance_amount: 0,
    w9_on_file: false,
    hourly_rate: 0,
    performance_rating: 5,
    total_jobs_completed: 0,
    status: "Active",
    notes: ""
  });
  const queryClient = useQueryClient();

  const { data: subcontractors = [] } = useQuery({
    queryKey: ['subcontractors'],
    queryFn: () => base44.entities.Subcontractor.list('-created_date'),
    initialData: [],
  });

  const createSubMutation = useMutation({
    mutationFn: (data) => base44.entities.Subcontractor.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subcontractors'] });
      setShowForm(false);
      resetForm();
    },
  });

  const resetForm = () => {
    setFormData({
      company_name: "",
      contact_name: "",
      email: "",
      phone: "",
      specialty: "Electrical",
      license_number: "",
      license_expiry: "",
      insurance_company: "",
      insurance_policy_number: "",
      insurance_expiry: "",
      insurance_amount: 0,
      w9_on_file: false,
      hourly_rate: 0,
      performance_rating: 5,
      total_jobs_completed: 0,
      status: "Active",
      notes: ""
    });
  };

  const isExpiring = (date) => {
    if (!date) return false;
    const days = differenceInDays(new Date(date), new Date());
    return days <= 30 && days > 0;
  };

  const isExpired = (date) => {
    if (!date) return false;
    return differenceInDays(new Date(date), new Date()) < 0;
  };

  const filteredSubs = filterStatus === 'all'
    ? subcontractors
    : subcontractors.filter(sub => sub.status === filterStatus);

  const activeCount = subcontractors.filter(s => s.status === 'Active').length;
  const expiringLicenses = subcontractors.filter(s => isExpiring(s.license_expiry) || isExpired(s.license_expiry)).length;
  const expiringInsurance = subcontractors.filter(s => isExpiring(s.insurance_expiry) || isExpired(s.insurance_expiry)).length;

  return (
    <div className="space-y-6">
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Subcontractors</h1>
            <p className="text-sm sm:text-base text-gray-600">Manage subcontractor compliance and performance</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Subcontractor
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4F4DD] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Active Subs</p>
          <p className="text-4xl font-bold text-[#6BA583]">{activeCount}</p>
        </div>
        <div className="clay-shadow bg-[#E5DEFF] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Total</p>
          <p className="text-4xl font-bold text-gray-800">{subcontractors.length}</p>
        </div>
        <div className="clay-shadow bg-[#FFE5D9] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">License Issues</p>
          <p className="text-4xl font-bold text-[#E06B8F]">{expiringLicenses}</p>
        </div>
        <div className="clay-shadow bg-[#FFE8F0] rounded-[20px] p-6">
          <p className="text-sm font-medium text-gray-600 mb-1">Insurance Issues</p>
          <p className="text-4xl font-bold text-[#E06B8F]">{expiringInsurance}</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'Active', 'Inactive', 'Suspended'].map(status => (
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

      {showForm && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Add Subcontractor</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Company Name</label>
                <Input
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Contact Name</label>
                <Input
                  value={formData.contact_name}
                  onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Phone</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Specialty</label>
                <Select value={formData.specialty} onValueChange={(value) => setFormData({ ...formData, specialty: value })}>
                  <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['Electrical', 'Plumbing', 'HVAC', 'Roofing', 'Flooring', 'Drywall', 'Painting', 'Carpentry', 'Other'].map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">License Number</label>
                <Input
                  value={formData.license_number}
                  onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">License Expiry</label>
                <Input
                  type="date"
                  value={formData.license_expiry}
                  onChange={(e) => setFormData({ ...formData, license_expiry: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Insurance Company</label>
                <Input
                  value={formData.insurance_company}
                  onChange={(e) => setFormData({ ...formData, insurance_company: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Policy Number</label>
                <Input
                  value={formData.insurance_policy_number}
                  onChange={(e) => setFormData({ ...formData, insurance_policy_number: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Insurance Expiry</label>
                <Input
                  type="date"
                  value={formData.insurance_expiry}
                  onChange={(e) => setFormData({ ...formData, insurance_expiry: e.target.value })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Hourly Rate</label>
                <Input
                  type="number"
                  value={formData.hourly_rate}
                  onChange={(e) => setFormData({ ...formData, hourly_rate: parseFloat(e.target.value) || 0 })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Performance Rating (1-5)</label>
                <Input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.performance_rating}
                  onChange={(e) => setFormData({ ...formData, performance_rating: parseInt(e.target.value) || 5 })}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Notes</label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="clay-inset rounded-[16px] border-0 bg-white/50"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button onClick={() => { setShowForm(false); resetForm(); }} variant="outline" className="clay-button rounded-[16px] border-0 bg-white/60">
                Cancel
              </Button>
              <Button
                onClick={() => createSubMutation.mutate(formData)}
                disabled={createSubMutation.isPending}
                className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold"
              >
                Add Subcontractor
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {filteredSubs.map((sub) => {
          const licenseExpiring = isExpiring(sub.license_expiry);
          const licenseExpired = isExpired(sub.license_expiry);
          const insuranceExpiring = isExpiring(sub.insurance_expiry);
          const insuranceExpired = isExpired(sub.insurance_expiry);
          
          return (
            <div
              key={sub.id}
              className={`clay-shadow rounded-[20px] p-6 ${
                sub.status === 'Active' ? 'bg-white/60' : 'bg-[#FFE5D9]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="clay-shadow-sm bg-white/80 rounded-[14px] p-2.5">
                      <User className="w-5 h-5 text-gray-700" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{sub.company_name}</h3>
                      <p className="text-sm text-gray-600">{sub.contact_name} • {sub.specialty}</p>
                    </div>
                    <span className={`clay-shadow-sm rounded-[12px] px-3 py-1 text-sm font-semibold ${
                      sub.status === 'Active' ? 'bg-[#D4F4DD] text-[#6BA583]' : 'bg-white/80 text-gray-700'
                    }`}>
                      {sub.status}
                    </span>
                  </div>

                  <div className="clay-inset bg-white/30 rounded-[16px] p-4 mb-3">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">Contact</p>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs text-gray-700">
                            <Phone className="w-3 h-3" />
                            {sub.phone}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-700">
                            <Mail className="w-3 h-3" />
                            {sub.email}
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">Rating</p>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < (sub.performance_rating || 0)
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{sub.total_jobs_completed} jobs</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">License</p>
                        {licenseExpired ? (
                          <p className="text-sm font-semibold text-[#E06B8F] flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            Expired
                          </p>
                        ) : licenseExpiring ? (
                          <p className="text-sm font-semibold text-[#E06B8F] flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            Expiring Soon
                          </p>
                        ) : (
                          <p className="text-sm font-semibold text-[#6BA583] flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Valid
                          </p>
                        )}
                        {sub.license_expiry && (
                          <p className="text-xs text-gray-600">{format(new Date(sub.license_expiry), 'MMM d, yyyy')}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">Insurance</p>
                        {insuranceExpired ? (
                          <p className="text-sm font-semibold text-[#E06B8F] flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            Expired
                          </p>
                        ) : insuranceExpiring ? (
                          <p className="text-sm font-semibold text-[#E06B8F] flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            Expiring Soon
                          </p>
                        ) : (
                          <p className="text-sm font-semibold text-[#6BA583] flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            Valid
                          </p>
                        )}
                        {sub.insurance_expiry && (
                          <p className="text-xs text-gray-600">{format(new Date(sub.insurance_expiry), 'MMM d, yyyy')}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {sub.hourly_rate > 0 && (
                    <p className="text-sm text-gray-600">
                      Hourly Rate: <span className="font-semibold text-gray-800">${sub.hourly_rate}/hr</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
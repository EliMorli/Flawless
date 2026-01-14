import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Building2, 
  Users, 
  DollarSign, 
  Zap, 
  Link2, 
  Shield,
  TrendingUp,
  FileText,
  Save,
  Upload
} from "lucide-react";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('company');
  const [companyProfile, setCompanyProfile] = useState({
    company_name: '',
    legal_name: '',
    ein: '',
    address: '',
    phone: '',
    email: '',
    timezone: 'America/New_York',
    currency: 'USD',
  });

  const [pricingDefaults, setPricingDefaults] = useState({
    payment_terms: 'Net 30',
    late_fee_percent: '1.5',
    retainage_percent: '10',
    invoice_prefix: 'INV',
    material_markup: '15',
    labor_markup: '35',
  });

  const [financialDefaults, setFinancialDefaults] = useState({
    tax_rate: '8.5',
    deposit_percent: '33',
    overdue_reminder_days: '2,5,10',
    payment_methods: 'ACH,Zelle,Check,Cash',
  });

  const [automationRules, setAutomationRules] = useState({
    lead_auto_convert: true,
    invoice_reminders: true,
    cost_overrun_alerts: true,
    daily_summary: true,
    weekly_payroll_prompt: true,
  });

  const queryClient = useQueryClient();

  const handleSaveCompanyProfile = () => {
    alert('Company profile saved! (Database integration pending)');
  };

  const handleSavePricing = () => {
    alert('Pricing defaults saved! (Database integration pending)');
  };

  const handleSaveFinancial = () => {
    alert('Financial defaults saved! (Database integration pending)');
  };

  const handleSaveAutomation = () => {
    alert('Automation rules saved! (Database integration pending)');
  };

  const tabs = [
    { id: 'company', label: 'Company Profile', icon: Building2, color: '#E5DEFF' },
    { id: 'users', label: 'Users & Roles', icon: Users, color: '#D4F4DD' },
    { id: 'pricing', label: 'Pricing & Templates', icon: DollarSign, color: '#FFE8F0' },
    { id: 'automation', label: 'Automation Rules', icon: Zap, color: '#FFF4D6' },
    { id: 'financial', label: 'Financial Defaults', icon: FileText, color: '#D4E9F7' },
    { id: 'integrations', label: 'Integrations', icon: Link2, color: '#FFE5D9' },
    { id: 'security', label: 'Security & Backups', icon: Shield, color: '#E5DEFF' },
    { id: 'analytics', label: 'Growth & Analytics', icon: TrendingUp, color: '#D4F4DD' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Settings</h1>
          <p className="text-sm sm:text-base text-gray-600">Configure company-wide preferences and business parameters</p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-3 sm:p-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`clay-button rounded-[14px] sm:rounded-[16px] p-3 sm:p-4 transition-all ${
                  isActive ? 'nav-item-active' : ''
                }`}
                style={{ backgroundColor: isActive ? tab.color : 'rgba(255,255,255,0.6)' }}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div 
                    className="clay-shadow-sm rounded-[10px] sm:rounded-[12px] p-1.5 sm:p-2"
                    style={{ backgroundColor: 'rgba(255,255,255,0.9)' }}
                  >
                    <Icon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-gray-800 text-left">{tab.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Sections */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6 lg:p-8">
        {/* Company Profile */}
        {activeTab === 'company' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Company Profile</h2>
              <p className="text-sm text-gray-600">Basic information used across invoices, contracts, and reports</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Company Name *</Label>
                <Input
                  value={companyProfile.company_name}
                  onChange={(e) => setCompanyProfile({...companyProfile, company_name: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="Flawless Remodeling"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Legal Business Name</Label>
                <Input
                  value={companyProfile.legal_name}
                  onChange={(e) => setCompanyProfile({...companyProfile, legal_name: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="Flawless Remodeling LLC"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">EIN / Tax ID</Label>
                <Input
                  value={companyProfile.ein}
                  onChange={(e) => setCompanyProfile({...companyProfile, ein: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="XX-XXXXXXX"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Phone</Label>
                <Input
                  value={companyProfile.phone}
                  onChange={(e) => setCompanyProfile({...companyProfile, phone: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">Business Address</Label>
              <Textarea
                value={companyProfile.address}
                onChange={(e) => setCompanyProfile({...companyProfile, address: e.target.value})}
                className="clay-inset rounded-[16px] border-0 bg-white/50 min-h-[80px]"
                placeholder="123 Main St, City, State ZIP"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Email</Label>
                <Input
                  type="email"
                  value={companyProfile.email}
                  onChange={(e) => setCompanyProfile({...companyProfile, email: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="info@company.com"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Timezone</Label>
                <Input
                  value={companyProfile.timezone}
                  onChange={(e) => setCompanyProfile({...companyProfile, timezone: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">Company Logo</Label>
              <div className="clay-inset rounded-[16px] bg-white/50 p-4 flex items-center gap-4">
                <Button className="clay-button rounded-[14px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Logo
                </Button>
                <span className="text-sm text-gray-600">PNG, JPG up to 2MB</span>
              </div>
            </div>

            <Button 
              onClick={handleSaveCompanyProfile}
              className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Company Profile
            </Button>
          </div>
        )}

        {/* Users & Roles */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Users & Roles</h2>
              <p className="text-sm text-gray-600">Manage team members and their permissions</p>
            </div>

            <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Role Permissions</h3>
              <div className="space-y-3">
                {[
                  { role: 'Owner', access: 'Full system access and settings' },
                  { role: 'Admin', access: 'Create/update all records, manage teams' },
                  { role: 'Sales Rep', access: 'Leads, clients, projects (own only)' },
                  { role: 'Project Manager', access: 'Projects, change orders, tasks, communications' },
                  { role: 'Accounting', access: 'Invoices, expenses, payroll, dashboard (financials)' },
                  { role: 'Technician', access: 'Assigned projects, upload reports, no financial access' },
                ].map((item, index) => (
                  <div key={index} className="clay-button bg-white/60 rounded-[14px] p-4">
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-gray-700 mt-0.5" />
                      <div>
                        <p className="font-semibold text-gray-800">{item.role}</p>
                        <p className="text-sm text-gray-600">{item.access}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Pricing & Templates */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Pricing & Templates</h2>
              <p className="text-sm text-gray-600">Set default pricing rules and document templates</p>
            </div>

            <div className="space-y-6">
              <div className="clay-shadow bg-[#FFE8F0] rounded-[20px] p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Invoice Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Terms</Label>
                    <Input
                      value={pricingDefaults.payment_terms}
                      onChange={(e) => setPricingDefaults({...pricingDefaults, payment_terms: e.target.value})}
                      className="clay-inset rounded-[16px] border-0 bg-white/50"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Invoice Prefix</Label>
                    <Input
                      value={pricingDefaults.invoice_prefix}
                      onChange={(e) => setPricingDefaults({...pricingDefaults, invoice_prefix: e.target.value})}
                      className="clay-inset rounded-[16px] border-0 bg-white/50"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Late Fee %</Label>
                    <Input
                      type="number"
                      value={pricingDefaults.late_fee_percent}
                      onChange={(e) => setPricingDefaults({...pricingDefaults, late_fee_percent: e.target.value})}
                      className="clay-inset rounded-[16px] border-0 bg-white/50"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Retainage %</Label>
                    <Input
                      type="number"
                      value={pricingDefaults.retainage_percent}
                      onChange={(e) => setPricingDefaults({...pricingDefaults, retainage_percent: e.target.value})}
                      className="clay-inset rounded-[16px] border-0 bg-white/50"
                    />
                  </div>
                </div>
              </div>

              <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Pricing Markups</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Material Markup %</Label>
                    <Input
                      type="number"
                      value={pricingDefaults.material_markup}
                      onChange={(e) => setPricingDefaults({...pricingDefaults, material_markup: e.target.value})}
                      className="clay-inset rounded-[16px] border-0 bg-white/50"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Labor Markup %</Label>
                    <Input
                      type="number"
                      value={pricingDefaults.labor_markup}
                      onChange={(e) => setPricingDefaults({...pricingDefaults, labor_markup: e.target.value})}
                      className="clay-inset rounded-[16px] border-0 bg-white/50"
                    />
                  </div>
                </div>
              </div>
            </div>

            <Button 
              onClick={handleSavePricing}
              className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Pricing Defaults
            </Button>
          </div>
        )}

        {/* Automation Rules */}
        {activeTab === 'automation' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Automation Rules</h2>
              <p className="text-sm text-gray-600">Configure automatic triggers and notifications</p>
            </div>

            <div className="space-y-4">
              {[
                { 
                  key: 'lead_auto_convert',
                  title: 'Lead → Project Auto-Conversion',
                  description: 'Automatically create project when lead status changes to "Won"',
                  checked: automationRules.lead_auto_convert
                },
                {
                  key: 'invoice_reminders',
                  title: 'Invoice Payment Reminders',
                  description: 'Send automatic reminders for overdue invoices',
                  checked: automationRules.invoice_reminders
                },
                {
                  key: 'cost_overrun_alerts',
                  title: 'Cost Overrun Alerts',
                  description: 'Notify when project costs exceed 85% of contract total',
                  checked: automationRules.cost_overrun_alerts
                },
                {
                  key: 'daily_summary',
                  title: 'Daily Dashboard Summary',
                  description: 'Email daily KPI summary to owner at 6:00 AM',
                  checked: automationRules.daily_summary
                },
                {
                  key: 'weekly_payroll_prompt',
                  title: 'Weekly Payroll Reminder',
                  description: 'Remind accounting team to process payroll every Friday',
                  checked: automationRules.weekly_payroll_prompt
                },
              ].map((rule) => (
                <div key={rule.key} className="clay-button rounded-[18px] p-4 bg-[#FFF4D6]">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <Zap className="w-5 h-5 text-gray-700 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{rule.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{rule.description}</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rule.checked}
                        onChange={(e) => setAutomationRules({...automationRules, [rule.key]: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6BA583]"></div>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <Button 
              onClick={handleSaveAutomation}
              className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Automation Rules
            </Button>
          </div>
        )}

        {/* Financial Defaults */}
        {activeTab === 'financial' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Financial Defaults</h2>
              <p className="text-sm text-gray-600">Company-wide financial parameters</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Default Tax Rate %</Label>
                  <Input
                    type="number"
                    value={financialDefaults.tax_rate}
                    onChange={(e) => setFinancialDefaults({...financialDefaults, tax_rate: e.target.value})}
                    className="clay-inset rounded-[16px] border-0 bg-white/50"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Deposit % Required</Label>
                  <Input
                    type="number"
                    value={financialDefaults.deposit_percent}
                    onChange={(e) => setFinancialDefaults({...financialDefaults, deposit_percent: e.target.value})}
                    className="clay-inset rounded-[16px] border-0 bg-white/50"
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Overdue Reminder Days (comma-separated)</Label>
                <Input
                  value={financialDefaults.overdue_reminder_days}
                  onChange={(e) => setFinancialDefaults({...financialDefaults, overdue_reminder_days: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="2,5,10"
                />
                <p className="text-xs text-gray-500 mt-1">Days after due date to send reminders</p>
              </div>

              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Preferred Payment Methods (comma-separated)</Label>
                <Input
                  value={financialDefaults.payment_methods}
                  onChange={(e) => setFinancialDefaults({...financialDefaults, payment_methods: e.target.value})}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="ACH,Zelle,Check,Cash"
                />
              </div>
            </div>

            <Button 
              onClick={handleSaveFinancial}
              className="clay-button rounded-[16px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Financial Defaults
            </Button>
          </div>
        )}

        {/* Integrations */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Integrations</h2>
              <p className="text-sm text-gray-600">Connect external tools and services</p>
            </div>

            <div className="space-y-3">
              {[
                { name: 'QuickBooks', description: 'Sync invoices and expenses', status: 'Not Connected' },
                { name: 'Google Drive', description: 'File storage and backup', status: 'Not Connected' },
                { name: 'Twilio / SMS', description: 'Send text reminders to clients', status: 'Not Connected' },
                { name: 'Email (SMTP)', description: 'Automated email notifications', status: 'Not Connected' },
                { name: 'Google Calendar', description: 'Sync project schedules', status: 'Not Connected' },
              ].map((integration, index) => (
                <div key={index} className="clay-button rounded-[18px] p-4 bg-white/60">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="clay-shadow-sm bg-[#FFE5D9] rounded-[12px] p-2">
                        <Link2 className="w-5 h-5 text-gray-700" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{integration.name}</p>
                        <p className="text-sm text-gray-600">{integration.description}</p>
                      </div>
                    </div>
                    <Button className="clay-button rounded-[14px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800">
                      Connect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security & Backups */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Security & Backups</h2>
              <p className="text-sm text-gray-600">Control access and data protection</p>
            </div>

            <div className="space-y-4">
              <div className="clay-button rounded-[18px] p-4 bg-[#E5DEFF]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-gray-700" />
                    <div>
                      <p className="font-semibold text-gray-800">Two-Factor Authentication (2FA)</p>
                      <p className="text-sm text-gray-600">Require 2FA for all users</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6BA583]"></div>
                  </label>
                </div>
              </div>

              <div className="clay-shadow bg-[#D4E9F7] rounded-[20px] p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Backup Settings</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Auto Backup Frequency</Label>
                    <select className="clay-inset rounded-[16px] border-0 bg-white/50 w-full px-4 py-2">
                      <option>Daily</option>
                      <option>Weekly</option>
                      <option>Monthly</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Access Log Retention (months)</Label>
                    <Input
                      type="number"
                      defaultValue="12"
                      className="clay-inset rounded-[16px] border-0 bg-white/50"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Growth & Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Growth & Analytics</h2>
              <p className="text-sm text-gray-600">Track performance and set business goals</p>
            </div>

            <div className="clay-shadow bg-[#D4F4DD] rounded-[20px] p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Business Goals</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Monthly Revenue Target ($)</Label>
                  <Input
                    type="number"
                    placeholder="100000"
                    className="clay-inset rounded-[16px] border-0 bg-white/50"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Gross Margin Target %</Label>
                  <Input
                    type="number"
                    placeholder="35"
                    className="clay-inset rounded-[16px] border-0 bg-white/50"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Lead Conversion Target %</Label>
                  <Input
                    type="number"
                    placeholder="25"
                    className="clay-inset rounded-[16px] border-0 bg-white/50"
                  />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Collection Efficiency %</Label>
                  <Input
                    type="number"
                    placeholder="95"
                    className="clay-inset rounded-[16px] border-0 bg-white/50"
                  />
                </div>
              </div>
            </div>

            <div className="clay-shadow bg-[#FFE8F0] rounded-[20px] p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Available Reports</h3>
              <div className="space-y-2">
                {[
                  'Lead Source Performance',
                  'Average Project Profit by Division',
                  'Client Lifetime Value',
                  'Monthly Cash Flow Forecast',
                  'Employee Productivity',
                  'Year-over-Year Growth Chart',
                ].map((report, index) => (
                  <div key={index} className="clay-button bg-white/60 rounded-[14px] p-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-800">{report}</span>
                    <Button className="clay-shadow-sm rounded-[12px] px-3 py-1 text-xs bg-white/80 hover:bg-[#E5DEFF]">
                      View Report
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
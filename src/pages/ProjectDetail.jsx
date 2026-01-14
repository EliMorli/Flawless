import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  DollarSign, 
  FileText,
  Receipt,
  FileEdit,
  MessageSquare,
  Paperclip,
  Plus,
  TrendingUp,
  AlertCircle,
  Upload,
  Download,
  Trash2
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import InvoiceForm from "../components/forms/InvoiceForm";
import ExpenseForm from "../components/forms/ExpenseForm";
import ChangeOrderForm from "../components/forms/ChangeOrderForm";
import CommunicationForm from "../components/forms/CommunicationForm";
import StageWorkflow from "../components/project/StageWorkflow";
import BudgetTracking from "../components/project/BudgetTracking";
import ProjectMilestones from "../components/project/ProjectMilestones";

export default function ProjectDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('id');
  
  const [activeTab, setActiveTab] = useState('overview');
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showCOForm, setShowCOForm] = useState(false);
  const [showCommForm, setShowCommForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFileType, setUploadFileType] = useState('Other');
  const [uploadDescription, setUploadDescription] = useState('');
  
  const queryClient = useQueryClient();

  const { data: project, isLoading: loadingProject } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const projects = await base44.entities.Project.list();
      return projects.find(p => p.id === projectId);
    },
    enabled: !!projectId,
  });

  const { data: client } = useQuery({
    queryKey: ['client', project?.client_id],
    queryFn: async () => {
      const clients = await base44.entities.Client.list();
      return clients.find(c => c.id === project.client_id);
    },
    enabled: !!project?.client_id,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['projectInvoices', projectId],
    queryFn: async () => {
      const allInvoices = await base44.entities.Invoice.list();
      return allInvoices.filter(inv => inv.project_id === projectId);
    },
    enabled: !!projectId,
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['projectExpenses', projectId],
    queryFn: async () => {
      const allExpenses = await base44.entities.Expense.list();
      return allExpenses.filter(exp => exp.project_id === projectId);
    },
    enabled: !!projectId,
  });

  const { data: changeOrders = [] } = useQuery({
    queryKey: ['projectChangeOrders', projectId],
    queryFn: async () => {
      const allCOs = await base44.entities.ChangeOrder.list();
      return allCOs.filter(co => co.project_id === projectId);
    },
    enabled: !!projectId,
  });

  const { data: communications = [] } = useQuery({
    queryKey: ['projectCommunications', projectId],
    queryFn: async () => {
      const allComms = await base44.entities.Communication.list();
      return allComms.filter(comm => comm.project_id === projectId);
    },
    enabled: !!projectId,
  });

  const { data: documents = [] } = useQuery({
    queryKey: ['projectDocuments', projectId],
    queryFn: async () => {
      const allDocs = await base44.entities.Document.list('-created_date');
      return allDocs.filter(doc => doc.project_id === projectId);
    },
    enabled: !!projectId,
  });

  const createInvoiceMutation = useMutation({
    mutationFn: (data) => base44.entities.Invoice.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectInvoices'] });
      setShowInvoiceForm(false);
    },
  });

  const createExpenseMutation = useMutation({
    mutationFn: (data) => base44.entities.Expense.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectExpenses'] });
      setShowExpenseForm(false);
    },
  });

  const createCOMutation = useMutation({
    mutationFn: (data) => base44.entities.ChangeOrder.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectChangeOrders'] });
      setShowCOForm(false);
    },
  });

  const createCommMutation = useMutation({
    mutationFn: (data) => base44.entities.Communication.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectCommunications'] });
      setShowCommForm(false);
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: (id) => base44.entities.Document.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectDocuments'] });
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.update(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      await base44.entities.Document.create({
        project_id: projectId,
        client_id: project.client_id,
        file_name: file.name,
        file_url: file_url,
        file_type: uploadFileType,
        description: uploadDescription,
        created_date: new Date().toISOString(), // Add created_date
      });

      queryClient.invalidateQueries({ queryKey: ['projectDocuments'] });
      setUploadDescription('');
      setUploadFileType('Other');
      e.target.value = ''; // Clear the file input
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      await deleteDocumentMutation.mutateAsync(docId);
    }
  };

  if (!projectId) {
    return <div className="p-8">Project ID not found</div>;
  }

  if (loadingProject) {
    return <div className="p-8">Loading...</div>;
  }

  if (!project) {
    return <div className="p-8">Project not found</div>;
  }

  // Financial calculations
  const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);
  const totalCollected = invoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);
  const subsExpenses = expenses.filter(e => e.category === 'Subcontractor').reduce((sum, e) => sum + (e.amount || 0), 0);
  const materialsExpenses = expenses.filter(e => e.category === 'Materials').reduce((sum, e) => sum + (e.amount || 0), 0);
  const generalExpenses = expenses.filter(e => !['Subcontractor', 'Materials', 'Payroll'].includes(e.category)).reduce((sum, e) => sum + (e.amount || 0), 0);
  const totalCosts = subsExpenses + materialsExpenses + generalExpenses;
  const profit = totalCollected - totalCosts;
  const profitMargin = project.contract_total > 0 ? (profit / project.contract_total) * 100 : 0;

  const approvedCOsTotal = changeOrders.filter(co => co.status === 'Approved').reduce((sum, co) => sum + (co.amount || 0), 0);
  const revisedContractTotal = (project.contract_total || 0) + approvedCOsTotal;

  // Timeline
  const daysDelayed = project.target_end_date && project.stage === 'In Progress' 
    ? Math.max(0, differenceInDays(new Date(), new Date(project.target_end_date)))
    : 0;

  const handleStageChange = (newStage) => {
    if (window.confirm(`Move project to ${newStage} stage?`)) {
      updateProjectMutation.mutate({ stage: newStage });
    }
  };

  const handleMilestonesUpdate = (milestones) => {
    updateProjectMutation.mutate({ milestones: JSON.stringify(milestones) });
  };

  const parsedMilestones = project?.milestones 
    ? (typeof project.milestones === 'string' ? JSON.parse(project.milestones) : project.milestones)
    : [];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'financial', label: 'Financial', icon: DollarSign },
    { id: 'invoices', label: 'Invoices', icon: FileText, count: invoices.length },
    { id: 'expenses', label: 'Expenses', icon: Receipt, count: expenses.length },
    { id: 'changeorders', label: 'Change Orders', icon: FileEdit, count: changeOrders.length },
    { id: 'communications', label: 'Communications', icon: MessageSquare, count: communications.length },
    { id: 'documents', label: 'Documents', icon: Paperclip, count: documents.length },
  ];

  const getStageColor = (stage) => {
    switch (stage) {
      case 'In Progress': return '#D4E9F7';
      case 'Inspection': return '#E5DEFF';
      case 'Invoiced': return '#FFE8F0';
      case 'Paid': return '#D4F4DD';
      default: return '#FFF4D6';
    }
  };

  const getDocumentIcon = (fileType) => {
    switch (fileType) {
      case 'Contract': return FileEdit;
      case 'Invoice': return FileText;
      case 'Receipt': return Receipt;
      case 'Photo': return Paperclip;
      case 'Drawing': return FileText;
      case 'Permit': return FileText;
      case 'Change Order': return FileEdit;
      default: return Paperclip;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <Link 
          to={createPageUrl('Projects')} 
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back to Projects</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{project.project_name}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <span 
                className="clay-shadow-sm rounded-[12px] px-3 py-1 text-sm font-semibold text-gray-700"
                style={{ backgroundColor: getStageColor(project.stage) }}
              >
                {project.stage}
              </span>
              {project.status_color && (
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full clay-shadow-sm"
                    style={{ 
                      backgroundColor: 
                        project.status_color === 'Green' ? '#6BA583' :
                        project.status_color === 'Yellow' ? '#F0B429' :
                        '#E06B8F'
                    }}
                  />
                  <span className="text-sm text-gray-600">{project.status_color} Status</span>
                </div>
              )}
              {daysDelayed > 0 && (
                <span className="clay-shadow-sm bg-[#FFE8F0] rounded-[12px] px-3 py-1 text-sm font-semibold text-[#E06B8F] flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {daysDelayed} days delayed
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
              <MapPin className="w-4 h-4" />
              <span>{project.address}</span>
              {project.city && <span>• {project.city}</span>}
            </div>

            {client && (
              <div className="mt-2 text-sm text-gray-600">
                <span className="font-semibold">Client:</span> {client.client_type === 'Company' ? client.company_name : client.contact_name}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => setShowInvoiceForm(true)}
              className="clay-button rounded-[14px] border-0 bg-[#FFE8F0] hover:bg-[#EED8E0] text-gray-800 text-sm px-4 h-9"
            >
              <Plus className="w-4 h-4 mr-1" />
              Invoice
            </Button>
            <Button
              onClick={() => setShowExpenseForm(true)}
              className="clay-button rounded-[14px] border-0 bg-[#FFF4D6] hover:bg-[#EFE4C6] text-gray-800 text-sm px-4 h-9"
            >
              <Plus className="w-4 h-4 mr-1" />
              Expense
            </Button>
            <Button
              onClick={() => setShowCOForm(true)}
              className="clay-button rounded-[14px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800 text-sm px-4 h-9"
            >
              <Plus className="w-4 h-4 mr-1" />
              Change Order
            </Button>
            <Button
              onClick={() => setShowCommForm(true)}
              className="clay-button rounded-[14px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 text-sm px-4 h-9"
            >
              <Plus className="w-4 h-4 mr-1" />
              Communication
            </Button>
          </div>
        </div>
      </div>

      {/* Forms */}
      {showInvoiceForm && (
        <InvoiceForm
          initialData={{ project_id: projectId, client_id: project.client_id }}
          onSubmit={(data) => createInvoiceMutation.mutate(data)}
          onCancel={() => setShowInvoiceForm(false)}
        />
      )}
      {showExpenseForm && (
        <ExpenseForm
          initialData={{ project_id: projectId }}
          onSubmit={(data) => createExpenseMutation.mutate(data)}
          onCancel={() => setShowExpenseForm(false)}
        />
      )}
      {showCOForm && (
        <ChangeOrderForm
          initialData={{ project_id: projectId }}
          onSubmit={(data) => createCOMutation.mutate(data)}
          onCancel={() => setShowCOForm(false)}
        />
      )}
      {showCommForm && (
        <CommunicationForm
          initialData={{ project_id: projectId, client_id: project.client_id }}
          onSubmit={(data) => createCommMutation.mutate(data)}
          onCancel={() => setShowCommForm(false)}
        />
      )}

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                activeTab === tab.id ? 'bg-[#E5DEFF]' : 'bg-white/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.count !== undefined && (
                <span className="clay-shadow-sm bg-white/80 rounded-full px-2 py-0.5 text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stage Workflow */}
          <StageWorkflow 
            currentStage={project.stage} 
            onStageChange={handleStageChange}
          />

          {/* Milestones */}
          <ProjectMilestones
            projectId={projectId}
            milestones={parsedMilestones}
            onUpdate={handleMilestonesUpdate}
          />

          <div className="grid lg:grid-cols-2 gap-6">
          {/* Project Details */}
          <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Project Details</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-600">Address</p>
                <p className="text-gray-800">{project.address}</p>
                {project.city && <p className="text-gray-600 text-sm">{project.city}, {project.zip}</p>}
              </div>
              {project.start_date && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Start Date</p>
                  <p className="text-gray-800">{format(new Date(project.start_date), 'MMM d, yyyy')}</p>
                </div>
              )}
              {project.target_end_date && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Target Completion</p>
                  <p className="text-gray-800">{format(new Date(project.target_end_date), 'MMM d, yyyy')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="clay-inset bg-white/30 rounded-[16px] p-3">
                <p className="text-xs font-medium text-gray-600 mb-1">Contract Total</p>
                <p className="text-2xl font-bold text-gray-800">${(project.contract_total || 0).toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-white/30 rounded-[16px] p-3">
                <p className="text-xs font-medium text-gray-600 mb-1">Change Orders</p>
                <p className="text-2xl font-bold text-gray-800">${approvedCOsTotal.toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-white/30 rounded-[16px] p-3">
                <p className="text-xs font-medium text-gray-600 mb-1">Total Invoiced</p>
                <p className="text-2xl font-bold text-gray-800">${totalInvoiced.toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-white/30 rounded-[16px] p-3">
                <p className="text-xs font-medium text-gray-600 mb-1">Profit to Date</p>
                <p className={`text-2xl font-bold ${profit >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                  ${profit.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          </div>
        </div>
      )}

      {activeTab === 'financial' && (
        <div className="space-y-6">
          {/* Budget vs Actual */}
          <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Budget vs Actual</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <BudgetTracking
                label="Revenue"
                budget={revisedContractTotal}
                actual={totalCollected}
              />
              <BudgetTracking
                label="Subcontractors"
                budget={project.contract_total * 0.4}
                actual={subsExpenses}
              />
              <BudgetTracking
                label="Materials"
                budget={project.contract_total * 0.25}
                actual={materialsExpenses}
              />
            </div>
          </div>

          <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Financial Summary</h2>
          
          {/* Revenue */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Revenue</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Original Contract</p>
                <p className="text-2xl font-bold text-gray-800">${(project.contract_total || 0).toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Approved COs</p>
                <p className="text-2xl font-bold text-gray-800">+${approvedCOsTotal.toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-[#D4F4DD] rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Revised Total</p>
                <p className="text-2xl font-bold text-gray-800">${revisedContractTotal.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Collections */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Collections</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Total Invoiced</p>
                <p className="text-2xl font-bold text-gray-800">${totalInvoiced.toLocaleString()}</p>
                <p className="text-xs text-gray-600 mt-1">
                  {revisedContractTotal > 0 ? `${((totalInvoiced / revisedContractTotal) * 100).toFixed(0)}% of contract` : '0%'}
                </p>
              </div>
              <div className="clay-inset bg-[#D4F4DD] rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Total Collected</p>
                <p className="text-2xl font-bold text-[#6BA583]">${totalCollected.toLocaleString()}</p>
                <p className="text-xs text-gray-600 mt-1">
                  {totalInvoiced > 0 ? `${((totalCollected / totalInvoiced) * 100).toFixed(0)}% collected` : '0%'}
                </p>
              </div>
            </div>
          </div>

          {/* Costs */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Costs</h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Subcontractors</p>
                <p className="text-xl font-bold text-gray-800">${subsExpenses.toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Materials</p>
                <p className="text-xl font-bold text-gray-800">${materialsExpenses.toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">General</p>
                <p className="text-xl font-bold text-gray-800">${generalExpenses.toLocaleString()}</p>
              </div>
              <div className="clay-inset bg-[#FFE8F0] rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Total Costs</p>
                <p className="text-xl font-bold text-[#E06B8F]">${totalCosts.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Profit */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Profit</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="clay-inset bg-[#D4F4DD] rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Profit to Date</p>
                <p className={`text-3xl font-bold ${profit >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                  ${profit.toLocaleString()}
                </p>
              </div>
              <div className="clay-inset bg-white/30 rounded-[16px] p-4">
                <p className="text-sm font-medium text-gray-600 mb-1">Profit Margin</p>
                <p className={`text-3xl font-bold ${profitMargin >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                  {profitMargin.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Invoices</h2>
          {invoices.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No invoices yet</p>
          ) : (
            <div className="space-y-3">
              {invoices.map(invoice => (
                <div key={invoice.id} className="clay-inset bg-white/30 rounded-[16px] p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800">Invoice #{invoice.invoice_number}</p>
                      <p className="text-sm text-gray-600">{format(new Date(invoice.invoice_date), 'MMM d, yyyy')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800">${invoice.amount.toLocaleString()}</p>
                      <p className="text-sm text-[#6BA583]">Paid: ${(invoice.paid_amount || 0).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'expenses' && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Expenses</h2>
          {expenses.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No expenses yet</p>
          ) : (
            <div className="space-y-3">
              {expenses.map(expense => (
                <div key={expense.id} className="clay-inset bg-white/30 rounded-[16px] p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800">{expense.vendor_name}</p>
                      <p className="text-sm text-gray-600">{expense.category} • {format(new Date(expense.date), 'MMM d, yyyy')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800">${expense.amount.toLocaleString()}</p>
                      {expense.paid && (
                        <span className="text-xs clay-shadow-sm bg-[#D4F4DD] rounded-[8px] px-2 py-1 text-[#6BA583]">Paid</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'changeorders' && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Change Orders</h2>
          {changeOrders.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No change orders yet</p>
          ) : (
            <div className="space-y-3">
              {changeOrders.map(co => (
                <div key={co.id} className="clay-inset bg-white/30 rounded-[16px] p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">{co.description}</p>
                      <p className="text-sm text-gray-600 mt-1">{co.status}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xl font-bold ${co.amount >= 0 ? 'text-gray-800' : 'text-[#E06B8F]'}`}>
                        {co.amount >= 0 ? '+' : ''}${co.amount.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'communications' && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Communications</h2>
          {communications.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No communications yet</p>
          ) : (
            <div className="space-y-3">
              {communications.map(comm => (
                <div key={comm.id} className="clay-inset bg-white/30 rounded-[16px] p-4">
                  <div className="flex items-start gap-3">
                    <div className="clay-shadow-sm bg-white/80 rounded-[12px] p-2">
                      <MessageSquare className="w-4 h-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-800">{comm.type}</span>
                        {comm.timestamp && (
                          <span className="text-sm text-gray-600">
                            {format(new Date(comm.timestamp), 'MMM d, h:mm a')}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700">{comm.summary}</p>
                      <p className="text-xs text-gray-500 mt-1">From: {comm.sender} → To: {comm.receiver}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Project Documents</h2>
          
          {/* Upload Section */}
          <div className="clay-inset bg-white/30 rounded-[20px] p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Upload New Document
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Document Type</label>
                <Select value={uploadFileType} onValueChange={setUploadFileType}>
                  <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Contract", "Invoice", "Receipt", "Photo", "Drawing", "Permit", "Change Order", "Other"].map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="md:col-span-2">
                <label className="text-sm font-semibold text-gray-700 mb-2 block">Description (Optional)</label>
                <Input
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  className="clay-inset rounded-[16px] border-0 bg-white/50"
                  placeholder="Brief description of the document"
                />
              </div>
            </div>

            <div>
              <label className="clay-button rounded-[16px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 py-3 inline-flex items-center gap-2 cursor-pointer">
                <Upload className="w-5 h-5" />
                {uploading ? 'Uploading...' : 'Choose File to Upload'}
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
              <p className="text-xs text-gray-500 mt-2">Supported formats: PDF, DOC, DOCX, JPG, PNG, Excel, etc.</p>
            </div>
          </div>

          {/* Documents List */}
          {documents.length === 0 ? (
            <div className="text-center py-12">
              <Paperclip className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 font-semibold">No documents uploaded yet</p>
              <p className="text-sm text-gray-500 mt-1">Upload contracts, photos, permits, and other files</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {documents.map((doc) => {
                const DocIcon = getDocumentIcon(doc.file_type);
                return (
                  <div key={doc.id} className="clay-button bg-white/60 rounded-[16px] p-4 hover:bg-white/80 transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div 
                          className="clay-shadow-sm rounded-[12px] p-2"
                          style={{ backgroundColor: '#D4E9F7' }}
                        >
                          <DocIcon className="w-5 h-5 text-gray-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-800 truncate">{doc.file_name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="clay-shadow-sm bg-white/80 rounded-[8px] px-2 py-0.5 text-xs font-semibold text-gray-700">
                              {doc.file_type}
                            </span>
                            {doc.created_date && (
                              <span className="text-xs text-gray-500">
                                {format(new Date(doc.created_date), 'MMM d, yyyy')}
                              </span>
                            )}
                          </div>
                          {doc.description && (
                            <p className="text-sm text-gray-600 mt-2">{doc.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <a
                          href={doc.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="clay-shadow-sm bg-white/80 rounded-[12px] p-2 hover:bg-[#D4F4DD] transition-colors"
                          title="Download/View"
                        >
                          <Download className="w-4 h-4 text-gray-700" />
                        </a>
                        <button
                          onClick={() => handleDeleteDocument(doc.id)}
                          className="clay-shadow-sm bg-white/80 rounded-[12px] p-2 hover:bg-[#FFE8F0] transition-colors"
                          title="Delete document"
                        >
                          <Trash2 className="w-4 h-4 text-gray-700" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
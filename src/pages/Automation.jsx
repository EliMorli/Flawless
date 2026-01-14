import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Zap, X } from "lucide-react";
import AutomationRule from "../components/automation/AutomationRule";
import AutomationStats from "../components/automation/AutomationStats";
import RecentActions from "../components/automation/RecentActions";

export default function AutomationPage() {
  const [showForm, setShowForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    trigger: '',
    action: '',
    description: '',
    frequency: 'immediate',
    enabled: true,
  });

  const queryClient = useQueryClient();

  // Fetch automation settings from Settings entity
  const { data: automationSettings = [], isLoading } = useQuery({
    queryKey: ['automationSettings'],
    queryFn: async () => {
      const settings = await base44.entities.Settings.list();
      return settings.filter(s => s.category === 'automation');
    },
    initialData: [],
  });

  const createRuleMutation = useMutation({
    mutationFn: (ruleData) => base44.entities.Settings.create({
      category: 'automation',
      key: `rule_${Date.now()}`,
      value: JSON.stringify(ruleData),
      label: ruleData.name,
      description: ruleData.description,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationSettings'] });
      setShowForm(false);
      setNewRule({ name: '', trigger: '', action: '', description: '', frequency: 'immediate', enabled: true });
    },
  });

  const toggleRuleMutation = useMutation({
    mutationFn: async (ruleId) => {
      const rule = automationSettings.find(s => s.id === ruleId);
      const ruleData = JSON.parse(rule.value);
      return base44.entities.Settings.update(ruleId, {
        value: JSON.stringify({ ...ruleData, enabled: !ruleData.enabled }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationSettings'] });
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: (ruleId) => base44.entities.Settings.delete(ruleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['automationSettings'] });
    },
  });

  const handleSubmit = () => {
    if (!newRule.name || !newRule.trigger || !newRule.action) {
      alert('Please fill in all required fields');
      return;
    }
    createRuleMutation.mutate(newRule);
  };

  const handleToggle = (ruleId) => {
    toggleRuleMutation.mutate(ruleId);
  };

  const handleDelete = (ruleId) => {
    if (window.confirm('Are you sure you want to delete this automation rule?')) {
      deleteRuleMutation.mutate(ruleId);
    }
  };

  // Parse rules from settings
  const rules = automationSettings.map(setting => ({
    id: setting.id,
    ...JSON.parse(setting.value),
  }));

  // Calculate stats
  const stats = {
    activeRules: rules.filter(r => r.enabled).length,
    actionsToday: 12, // Mock data - in real app would come from action logs
    pendingActions: 5,
    actionsThisWeek: 47,
  };

  // Mock recent actions - in real app would come from action logs
  const recentActions = [
    {
      type: 'email',
      title: 'Payment Reminder Sent',
      description: 'Invoice #1023 overdue reminder sent to client',
      timestamp: new Date().toISOString(),
      status: 'Sent',
    },
    {
      type: 'notification',
      title: 'Lead Follow-up Alert',
      description: 'Follow-up due for lead: Kitchen Remodel',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      status: 'Sent',
    },
    {
      type: 'status_update',
      title: 'Project Stage Updated',
      description: 'Project moved to Inspection stage',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      status: 'Complete',
    },
  ];

  const triggerOptions = [
    { value: 'invoice_overdue', label: 'Invoice Overdue' },
    { value: 'project_stage_change', label: 'Project Stage Change' },
    { value: 'lead_follow_up', label: 'Lead Follow-up Due' },
    { value: 'task_deadline', label: 'Task Deadline Approaching' },
    { value: 'payment_received', label: 'Payment Received' },
  ];

  const actionOptions = [
    { value: 'Send Email', label: 'Send Email' },
    { value: 'Create Task', label: 'Create Task' },
    { value: 'Send Notification', label: 'Send Notification' },
    { value: 'Update Status', label: 'Update Status' },
    { value: 'Log Communication', label: 'Log Communication' },
  ];

  const frequencyOptions = [
    { value: 'immediate', label: 'Immediate' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Automation</h1>
            <p className="text-sm sm:text-base text-gray-600">Set up automated workflows and triggers</p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Automation Rule
          </Button>
        </div>
      </div>

      {/* Stats */}
      <AutomationStats stats={stats} />

      {/* New Rule Form */}
      {showForm && (
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#6BA583]" />
              Create Automation Rule
            </h2>
            <button
              onClick={() => setShowForm(false)}
              className="clay-shadow-sm bg-white/80 rounded-[12px] p-2 hover:bg-[#FFE8F0]"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Rule Name</label>
              <Input
                value={newRule.name}
                onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                placeholder="e.g. Overdue Invoice Reminder"
                className="clay-inset rounded-[14px] border-0 bg-white/50"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Trigger Event</label>
              <Select value={newRule.trigger} onValueChange={(value) => setNewRule({ ...newRule, trigger: value })}>
                <SelectTrigger className="clay-inset rounded-[14px] border-0 bg-white/50">
                  <SelectValue placeholder="Select trigger" />
                </SelectTrigger>
                <SelectContent>
                  {triggerOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Action to Perform</label>
              <Select value={newRule.action} onValueChange={(value) => setNewRule({ ...newRule, action: value })}>
                <SelectTrigger className="clay-inset rounded-[14px] border-0 bg-white/50">
                  <SelectValue placeholder="Select action" />
                </SelectTrigger>
                <SelectContent>
                  {actionOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Frequency</label>
              <Select value={newRule.frequency} onValueChange={(value) => setNewRule({ ...newRule, frequency: value })}>
                <SelectTrigger className="clay-inset rounded-[14px] border-0 bg-white/50">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  {frequencyOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Description</label>
              <Input
                value={newRule.description}
                onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                placeholder="Describe what this automation does"
                className="clay-inset rounded-[14px] border-0 bg-white/50"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button
              onClick={() => setShowForm(false)}
              className="clay-button rounded-[14px] border-0 bg-white/60 hover:bg-white/80 text-gray-800 px-6"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="clay-button rounded-[14px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6"
            >
              Create Rule
            </Button>
          </div>
        </div>
      )}

      {/* Automation Rules */}
      <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Active Automation Rules</h2>
        
        {rules.length === 0 ? (
          <div className="text-center py-12 clay-inset bg-white/30 rounded-[16px]">
            <Zap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-semibold">No automation rules yet</p>
            <p className="text-sm text-gray-500 mt-1">Create your first automation to save time</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rules.map(rule => (
              <AutomationRule
                key={rule.id}
                rule={rule}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recent Actions */}
      <RecentActions actions={recentActions} />
    </div>
  );
}
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Briefcase, 
  DollarSign, 
  TrendingUp, 
  AlertCircle,
  Calendar,
  Users,
  Plus,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import KPICard from "../components/dashboard/KPICard";
import ActionFeed from "../components/dashboard/ActionFeed";
import TaskForm from "../components/forms/TaskForm";
import { format, differenceInDays } from "date-fns";

export default function Dashboard() {
  const [showTaskForm, setShowTaskForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: invoices = [], isLoading: loadingInvoices } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list(),
    initialData: [],
  });

  const { data: expenses = [], isLoading: loadingExpenses } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list(),
    initialData: [],
  });

  const { data: leads = [], isLoading: loadingLeads } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: [],
  });

  const { data: tasks = [], isLoading: loadingTasks } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.list('-due_date'),
    initialData: [],
  });

  const createTaskMutation = useMutation({
    mutationFn: (taskData) => base44.entities.Task.create(taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowTaskForm(false);
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Task.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // Calculate KPIs
  const activeProjectsCount = projects.filter(p => 
    ['Estimate', 'In Progress', 'Inspection', 'Invoiced', 'Paid'].includes(p.stage)
  ).length;

  const totalAROpen = invoices.reduce((sum, inv) => {
    const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
    return sum + (remaining > 0 ? remaining : 0);
  }, 0);

  const profitMTD = projects.reduce((sum, p) => sum + (p.profit_to_date || 0), 0);

  const today = new Date();
  const next7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const moneyInNext7 = invoices.reduce((sum, inv) => {
    const dueDate = new Date(inv.due_date);
    const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
    if (remaining > 0 && dueDate >= today && dueDate <= next7Days) {
      return sum + remaining;
    }
    return sum;
  }, 0);

  const moneyOutNext7 = expenses.reduce((sum, exp) => {
    if (!exp.paid) {
      const expDate = new Date(exp.date);
      if (expDate >= today && expDate <= next7Days) {
        return sum + (exp.amount || 0);
      }
    }
    return sum;
  }, 0);

  // Generate action items
  const actionItems = [];
  
  // User-created tasks that are open and due soon
  const openTasks = tasks.filter(task => task.status !== 'Completed');
  openTasks.forEach(task => {
    if (task.due_date) {
      const dueDate = new Date(task.due_date);
      const daysUntilDue = differenceInDays(dueDate, today);
      
      if (daysUntilDue <= 3 && daysUntilDue >= 0) {
        actionItems.push({
          title: task.title,
          description: `Due ${daysUntilDue === 0 ? 'today' : `in ${daysUntilDue} day${daysUntilDue > 1 ? 's' : ''}`}`,
          priority: task.priority === 'Urgent' || task.priority === 'High' ? 'urgent' : 'normal',
          type: 'task',
          id: task.id,
          status: task.status,
        });
      }
    } else if (task.priority === 'Urgent' || task.priority === 'High') {
      actionItems.push({
        title: task.title,
        description: `${task.priority} priority task`,
        priority: 'urgent',
        type: 'task',
        id: task.id,
        status: task.status,
      });
    }
  });
  
  // Overdue invoices
  invoices.forEach(inv => {
    const remaining = (inv.amount || 0) - (inv.paid_amount || 0);
    const dueDate = new Date(inv.due_date);
    const daysPastDue = differenceInDays(today, dueDate);
    
    if (remaining > 0 && daysPastDue > 0) {
      actionItems.push({
        title: `Invoice ${inv.invoice_number} Overdue`,
        description: `$${remaining.toFixed(2)} • ${daysPastDue} days past due`,
        priority: daysPastDue > 14 ? 'urgent' : 'high',
        type: 'invoice',
      });
    }
  });

  // Projects behind schedule
  projects.forEach(proj => {
    if (proj.target_end_date && proj.stage === 'In Progress') {
      const targetDate = new Date(proj.target_end_date);
      const daysLate = differenceInDays(today, targetDate);
      if (daysLate > 0) {
        actionItems.push({
          title: `${proj.project_name} Behind Schedule`,
          description: `${daysLate} days past target completion`,
          priority: daysLate > 7 ? 'urgent' : 'high',
          type: 'project',
        });
      }
    }
  });

  // Unpaid expenses this week
  const unpaidExpensesThisWeek = expenses.filter(exp => {
    if (!exp.paid) {
      const expDate = new Date(exp.date);
      return expDate >= today && expDate <= next7Days;
    }
    return false;
  });

  if (unpaidExpensesThisWeek.length > 0) {
    actionItems.push({
      title: `${unpaidExpensesThisWeek.length} Expenses Due This Week`,
      description: `Total: $${unpaidExpensesThisWeek.reduce((sum, e) => sum + (e.amount || 0), 0).toFixed(2)}`,
      priority: 'normal',
      type: 'expense',
    });
  }

  // New leads
  const newLeads = leads.filter(l => l.status === 'New');
  if (newLeads.length > 0) {
    actionItems.push({
      title: `${newLeads.length} New Leads`,
      description: 'Waiting for contact',
      priority: 'normal',
      type: 'lead',
    });
  }

  const handleCompleteTask = async (taskId) => {
    await updateTaskMutation.mutateAsync({
      id: taskId,
      data: { status: 'Completed' }
    });
  };

  const isLoading = loadingProjects || loadingInvoices || loadingExpenses || loadingLeads || loadingTasks;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Owner Dashboard</h1>
            <p className="text-sm sm:text-base text-gray-600">
              {format(today, 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          <Button
            onClick={() => setShowTaskForm(true)}
            className="clay-button rounded-[18px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Task Form */}
      {showTaskForm && (
        <TaskForm
          onSubmit={(data) => createTaskMutation.mutate(data)}
          onCancel={() => setShowTaskForm(false)}
        />
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <KPICard
          title="Active Projects"
          value={isLoading ? "..." : activeProjectsCount}
          icon={Briefcase}
          color="#E5DEFF"
          subtitle="Currently in progress"
        />
        <KPICard
          title="AR Open"
          value={isLoading ? "..." : `$${totalAROpen.toLocaleString()}`}
          icon={DollarSign}
          color="#FFE8F0"
          subtitle="Outstanding invoices"
        />
        <KPICard
          title="Profit MTD"
          value={isLoading ? "..." : `$${profitMTD.toLocaleString()}`}
          icon={TrendingUp}
          color="#D4F4DD"
          trend={12}
          subtitle="Month to date"
        />
        <KPICard
          title="Money In (7d)"
          value={isLoading ? "..." : `$${moneyInNext7.toLocaleString()}`}
          icon={Calendar}
          color="#D4E9F7"
          subtitle="Expected next week"
        />
        <KPICard
          title="Money Out (7d)"
          value={isLoading ? "..." : `$${moneyOutNext7.toLocaleString()}`}
          icon={AlertCircle}
          color="#FFF4D6"
          subtitle="Due next week"
        />
        <KPICard
          title="Net Forecast"
          value={isLoading ? "..." : `$${(moneyInNext7 - moneyOutNext7).toLocaleString()}`}
          icon={TrendingUp}
          color="#D4F4DD"
          subtitle="7-day net cash"
        />
      </div>

      {/* Action Feed and Recent Projects */}
      <div className="grid lg:grid-cols-2 gap-6">
        <ActionFeed actions={actionItems} onCompleteTask={handleCompleteTask} />
        
        {/* Recent Projects */}
        <div className="clay-shadow bg-white/60 rounded-[24px] p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Recent Projects</h2>
          <div className="space-y-3">
            {projects.slice(0, 5).map((project, index) => (
              <div 
                key={project.id}
                className="clay-button rounded-[18px] p-4"
                style={{ 
                  backgroundColor: 
                    project.status_color === 'Green' ? '#D4F4DD' :
                    project.status_color === 'Yellow' ? '#FFF4D6' :
                    project.status_color === 'Red' ? '#FFE8F0' : '#E5DEFF'
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{project.project_name}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{project.stage}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-800 text-sm">
                      ${(project.contract_total || 0).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {project.total_collected > 0 
                        ? `${((project.total_collected / project.contract_total) * 100).toFixed(0)}% collected`
                        : 'Not invoiced'
                      }
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
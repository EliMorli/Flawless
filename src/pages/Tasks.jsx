import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, CheckCircle, Clock, Circle, Calendar, User, AlertCircle, Pencil, Trash2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import TaskForm from "../components/forms/TaskForm";

export default function TasksPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.list('-created_date'),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const createTaskMutation = useMutation({
    mutationFn: (taskData) => base44.entities.Task.create(taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowForm(false);
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Task.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowForm(false);
      setEditingTask(null);
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id) => base44.entities.Task.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.project_name || null;
  };

  const filteredTasks = tasks.filter(task => {
    const statusMatch = filterStatus === 'all' || task.status === filterStatus;
    const priorityMatch = filterPriority === 'all' || task.priority === filterPriority;
    return statusMatch && priorityMatch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open': return '#FFE8F0';
      case 'In Progress': return '#D4E9F7';
      case 'Completed': return '#D4F4DD';
      default: return '#E5DEFF';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Low': return '#D4E9F7';
      case 'Medium': return '#FFF4D6';
      case 'High': return '#FFE5D9';
      case 'Urgent': return '#FFE8F0';
      default: return '#E5DEFF';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Open': return Circle;
      case 'In Progress': return Clock;
      case 'Completed': return CheckCircle;
      default: return Circle;
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    await updateTaskMutation.mutateAsync({
      id: taskId,
      data: { status: newStatus }
    });
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDelete = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTaskMutation.mutateAsync(taskId);
    }
  };

  const handleSubmit = (data) => {
    if (editingTask) {
      updateTaskMutation.mutate({ id: editingTask.id, data });
    } else {
      createTaskMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const today = new Date();
  const openTasks = tasks.filter(t => t.status === 'Open').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const overdueTasks = tasks.filter(t => {
    if (t.status !== 'Completed' && t.due_date) {
      return new Date(t.due_date) < today;
    }
    return false;
  }).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Tasks</h1>
            <p className="text-sm sm:text-base text-gray-600">Manage and track all your action items</p>
          </div>
          <Button
            onClick={() => {
              setEditingTask(null);
              setShowForm(true);
            }}
            className="clay-button rounded-[18px] border-0 bg-[#E5DEFF] hover:bg-[#D4CCEE] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto flex-shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Task
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#FFE8F0] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Open</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{openTasks}</p>
        </div>
        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">In Progress</p>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{inProgressTasks}</p>
        </div>
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Completed</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#6BA583]">{completedTasks}</p>
        </div>
        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Overdue</p>
          <p className="text-3xl sm:text-4xl font-bold text-[#E06B8F]">{overdueTasks}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold ${
              filterStatus === 'all' ? 'bg-[#E5DEFF]' : 'bg-white/60'
            }`}
          >
            All Status ({tasks.length})
          </button>
          {['Open', 'In Progress', 'Completed'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold`}
              style={{ 
                backgroundColor: filterStatus === status ? getStatusColor(status) : 'rgba(255,255,255,0.6)'
              }}
            >
              {status} ({tasks.filter(t => t.status === status).length})
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setFilterPriority('all')}
            className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold ${
              filterPriority === 'all' ? 'bg-[#E5DEFF]' : 'bg-white/60'
            }`}
          >
            All Priority
          </button>
          {['Low', 'Medium', 'High', 'Urgent'].map(priority => (
            <button
              key={priority}
              onClick={() => setFilterPriority(priority)}
              className={`clay-button rounded-[16px] px-4 py-2 text-sm font-semibold`}
              style={{ 
                backgroundColor: filterPriority === priority ? getPriorityColor(priority) : 'rgba(255,255,255,0.6)'
              }}
            >
              {priority}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <TaskForm
          initialData={editingTask}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Tasks List */}
      <div className="grid gap-4">
        {filteredTasks.map((task) => {
          const StatusIcon = getStatusIcon(task.status);
          const projectName = task.project_id ? getProjectName(task.project_id) : null;
          const isOverdue = task.due_date && task.status !== 'Completed' && new Date(task.due_date) < today;
          const daysUntilDue = task.due_date ? differenceInDays(new Date(task.due_date), today) : null;
          
          return (
            <div
              key={task.id}
              className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01]"
              style={{ backgroundColor: getStatusColor(task.status) }}
            >
              <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div className="flex-1 w-full">
                  <div className="flex items-start gap-2 sm:gap-3 mb-3">
                    <button
                      onClick={() => {
                        const statusFlow = {
                          'Open': 'In Progress',
                          'In Progress': 'Completed',
                          'Completed': 'Open'
                        };
                        handleStatusChange(task.id, statusFlow[task.status]);
                      }}
                      className="clay-shadow-sm bg-white/80 rounded-[12px] sm:rounded-[14px] p-2 sm:p-2.5 hover:bg-white transition-colors flex-shrink-0"
                      title="Change status"
                    >
                      <StatusIcon className={`w-4 h-4 sm:w-5 sm:h-5 ${
                        task.status === 'Completed' ? 'text-[#6BA583]' :
                        task.status === 'In Progress' ? 'text-[#5B9BD5]' :
                        'text-gray-500'
                      }`} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-base sm:text-lg font-bold text-gray-800 break-words ${task.status === 'Completed' ? 'line-through' : ''}`}>
                        {task.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span 
                          className="clay-shadow-sm rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold"
                          style={{ backgroundColor: getPriorityColor(task.priority) }}
                        >
                          {task.priority}
                        </span>
                        <span className="clay-shadow-sm bg-white/80 rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold text-gray-700">
                          {task.status}
                        </span>
                        {isOverdue && (
                          <span className="clay-shadow-sm bg-[#FFE8F0] rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold text-[#E06B8F] inline-flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Overdue
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {task.description && (
                    <p className="text-xs sm:text-sm text-gray-700 clay-inset bg-white/30 rounded-[12px] sm:rounded-[14px] p-3 mb-3 break-words">
                      {task.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600">
                    {task.due_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Due: {format(new Date(task.due_date), 'MMM d, yyyy')}
                          {daysUntilDue !== null && task.status !== 'Completed' && (
                            <span className={`ml-1 ${isOverdue ? 'text-[#E06B8F] font-semibold' : ''}`}>
                              ({daysUntilDue === 0 ? 'Today' : 
                                daysUntilDue > 0 ? `in ${daysUntilDue}d` : 
                                `${Math.abs(daysUntilDue)}d overdue`})
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                    {task.assigned_to && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{task.assigned_to}</span>
                      </div>
                    )}
                    {projectName && (
                      <span className="clay-shadow-sm bg-white/80 rounded-[10px] px-2 py-1 text-xs font-medium">
                        Project: {projectName}
                      </span>
                    )}
                  </div>

                  {task.notes && (
                    <p className="text-[10px] sm:text-xs text-gray-600 mt-3 italic break-words">
                      Note: {task.notes}
                    </p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:gap-3 w-full sm:w-auto sm:ml-4">
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] sm:text-xs text-gray-500">Created</p>
                    <p className="text-xs sm:text-sm font-semibold text-gray-700">
                      {format(new Date(task.created_date), 'MMM d')}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(task)}
                      className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#D4E9F7] transition-colors"
                      title="Edit task"
                    >
                      <Pencil className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#FFE8F0] transition-colors"
                      title="Delete task"
                    >
                      <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div className="clay-shadow bg-white/60 rounded-[20px] p-12 text-center">
          <CheckCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 font-semibold">No tasks found</p>
          <p className="text-sm text-gray-500 mt-1">Create a new task to get started</p>
        </div>
      )}
    </div>
  );
}
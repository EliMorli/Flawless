import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, MapPin, Calendar, DollarSign, TrendingUp, Pencil, Trash2, FileText, Receipt, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import ProjectForm from "../components/forms/ProjectForm";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function ProjectsPage() {
  const [filterStage, setFilterStage] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const queryClient = useQueryClient();

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('-created_at'),
    initialData: [],
  });

  const createProjectMutation = useMutation({
    mutationFn: (projectData) => base44.entities.Project.create(projectData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowForm(false);
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Project.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowForm(false);
      setEditingProject(null);
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id) => base44.entities.Project.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDelete = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      await deleteProjectMutation.mutateAsync(projectId);
    }
  };

  const handleSubmit = (data) => {
    if (editingProject) {
      updateProjectMutation.mutate({ id: editingProject.id, data });
    } else {
      createProjectMutation.mutate(data);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  const stages = ['Lead', 'Estimate', 'In Progress', 'Inspection', 'Invoiced', 'Paid', 'Warranty', 'Closed'];

  const filteredProjects = filterStage === 'all'
    ? projects
    : projects.filter(p => p.stage === filterStage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-1">Track project lifecycle and financials</p>
        </div>
        <Button
          onClick={() => {
            setEditingProject(null);
            setShowForm(true);
          }}
          className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-4 h-10"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {/* Stage Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterStage('all')}
          className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
            filterStage === 'all'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          All ({projects.length})
        </button>
        {stages.map(stage => {
          const count = projects.filter(p => p.stage === stage).length;
          return (
            <button
              key={stage}
              onClick={() => setFilterStage(stage)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
                filterStage === stage
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {stage} ({count})
            </button>
          );
        })}
      </div>

      {/* Form */}
      {showForm && (
        <ProjectForm
          initialData={editingProject}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* Projects Grid */}
      <div className="grid gap-4">
        {filteredProjects.map((project) => (
          <Link
            key={project.id}
            to={`${createPageUrl('ProjectDetail')}?id=${project.id}`}
            className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 hover:shadow-md transition-shadow block"
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
              <div className="flex-1 w-full">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{project.project_name}</h3>
                  <span className="bg-gray-100 rounded-md px-2 py-1 text-xs font-medium text-gray-600">
                    {project.stage}
                  </span>
                  {project.status_color && (
                    <div
                      className={`w-2 h-2 rounded-full ${
                        project.status_color === 'Green' ? 'bg-green-500' :
                        project.status_color === 'Yellow' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin className="w-4 h-4" />
                  <span>{project.address}</span>
                  {project.city && <span>• {project.city}</span>}
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 w-full sm:w-auto">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-gray-500 mb-1">Contract Total</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${(project.contract_total || 0).toLocaleString()}
                  </p>
                  {project.approved_change_orders > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      +${project.approved_change_orders.toLocaleString()} in COs
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleEdit(project);
                    }}
                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    title="Edit project"
                  >
                    <Pencil className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleDelete(project.id);
                    }}
                    className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-gray-50 rounded-lg p-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Invoiced</p>
                <p className="text-lg font-semibold text-gray-900">
                  ${(project.total_invoiced || 0).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  {project.contract_total > 0
                    ? `${((project.total_invoiced / project.contract_total) * 100).toFixed(0)}%`
                    : '0%'
                  }
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Collected</p>
                <p className="text-lg font-semibold text-gray-900">
                  ${(project.total_collected || 0).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  {project.total_invoiced > 0
                    ? `${((project.total_collected / project.total_invoiced) * 100).toFixed(0)}%`
                    : '0%'
                  }
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Costs</p>
                <p className="text-lg font-semibold text-gray-900">
                  ${((project.subs_cost_to_date || 0) + (project.materials_cost_to_date || 0) + (project.general_expenses_to_date || 0)).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Profit</p>
                <p className={`text-lg font-semibold ${project.profit_to_date >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${(project.profit_to_date || 0).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  {project.contract_total > 0
                    ? `${((project.profit_to_date / project.contract_total) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </p>
              </div>
            </div>

            {/* Quick Stats Row */}
            <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                <span>Invoices: {project.total_invoiced || 0}</span>
              </div>
              <div className="flex items-center gap-1">
                <Receipt className="w-3 h-3" />
                <span>Expenses: {(project.subs_cost_to_date || 0) + (project.materials_cost_to_date || 0)}</span>
              </div>
              {project.target_end_date && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>Due: {format(new Date(project.target_end_date), 'MMM d')}</span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
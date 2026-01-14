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

  const getStageColor = (stage) => {
    switch (stage) {
      case 'Lead': return '#FFE5D9';
      case 'Estimate': return '#FFF4D6';
      case 'In Progress': return '#D4E9F7';
      case 'Inspection': return '#E5DEFF';
      case 'Invoiced': return '#FFE8F0';
      case 'Paid': return '#D4F4DD';
      case 'Warranty': return '#D4E9F7';
      case 'Closed': return '#F0F0F0';
      default: return '#E5DEFF';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Projects</h1>
            <p className="text-sm sm:text-base text-gray-600">Track project lifecycle and financials</p>
          </div>
          <Button
            onClick={() => {
              setEditingProject(null);
              setShowForm(true);
            }}
            className="clay-button rounded-[18px] border-0 bg-[#D4E9F7] hover:bg-[#C4D9E7] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Project
          </Button>
        </div>
      </div>

      {/* Stage Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => setFilterStage('all')}
          className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
            filterStage === 'all' ? 'bg-[#E5DEFF]' : 'bg-white/60'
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
              className={`clay-button rounded-[16px] px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all`}
              style={{ 
                backgroundColor: filterStage === stage ? getStageColor(stage) : 'rgba(255,255,255,0.6)'
              }}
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
            className="clay-shadow rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 transition-all duration-300 hover:scale-[1.01] block"
            style={{ backgroundColor: getStageColor(project.stage) }}
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
              <div className="flex-1 w-full">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 break-words">{project.project_name}</h3>
                  <span className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold text-gray-700 whitespace-nowrap">
                    {project.stage}
                  </span>
                  {project.status_color && (
                    <div 
                      className="w-3 h-3 rounded-full clay-shadow-sm flex-shrink-0"
                      style={{ 
                        backgroundColor: 
                          project.status_color === 'Green' ? '#6BA583' :
                          project.status_color === 'Yellow' ? '#F0B429' :
                          '#E06B8F'
                      }}
                    />
                  )}
                </div>
                
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                  <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="break-words">{project.address}</span>
                  {project.city && <span>• {project.city}</span>}
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 w-full sm:w-auto">
                <div className="text-left sm:text-right">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Contract Total</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-800">
                    ${(project.contract_total || 0).toLocaleString()}
                  </p>
                  {project.approved_change_orders > 0 && (
                    <p className="text-[10px] sm:text-xs text-gray-600 mt-1">
                      +${project.approved_change_orders.toLocaleString()} in COs
                    </p>
                  )}
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleEdit(project);
                    }}
                    className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#D4E9F7] transition-colors"
                    title="Edit project"
                  >
                    <Pencil className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleDelete(project.id);
                    }}
                    className="clay-shadow-sm bg-white/80 rounded-[10px] sm:rounded-[12px] p-2 hover:bg-[#FFE8F0] transition-colors"
                    title="Delete project"
                  >
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                  </button>
                </div>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 clay-inset bg-white/30 rounded-[14px] sm:rounded-[16px] p-3 sm:p-4">
              <div>
                <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Invoiced</p>
                <p className="text-base sm:text-lg font-bold text-gray-800">
                  ${(project.total_invoiced || 0).toLocaleString()}
                </p>
                <p className="text-[10px] sm:text-xs text-gray-600">
                  {project.contract_total > 0 
                    ? `${((project.total_invoiced / project.contract_total) * 100).toFixed(0)}%`
                    : '0%'
                  }
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Collected</p>
                <p className="text-base sm:text-lg font-bold text-gray-800">
                  ${(project.total_collected || 0).toLocaleString()}
                </p>
                <p className="text-[10px] sm:text-xs text-gray-600">
                  {project.total_invoiced > 0 
                    ? `${((project.total_collected / project.total_invoiced) * 100).toFixed(0)}%`
                    : '0%'
                  }
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Total Costs</p>
                <p className="text-base sm:text-lg font-bold text-gray-800">
                  ${((project.subs_cost_to_date || 0) + (project.materials_cost_to_date || 0) + (project.general_expenses_to_date || 0)).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[10px] sm:text-xs font-medium text-gray-600 mb-1">Profit</p>
                <p className={`text-base sm:text-lg font-bold ${project.profit_to_date >= 0 ? 'text-[#6BA583]' : 'text-[#E06B8F]'}`}>
                  ${(project.profit_to_date || 0).toLocaleString()}
                </p>
                <p className="text-[10px] sm:text-xs text-gray-600">
                  {project.contract_total > 0 
                    ? `${((project.profit_to_date / project.contract_total) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </p>
              </div>
            </div>

            {/* Quick Stats Row */}
            <div className="flex items-center gap-3 mt-4 text-xs text-gray-600 overflow-x-auto pb-2">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <FileText className="w-3 h-3" />
                <span>Invoices: {project.total_invoiced || 0}</span>
              </div>
              <div className="flex items-center gap-1 whitespace-nowrap">
                <Receipt className="w-3 h-3" />
                <span>Expenses: {(project.subs_cost_to_date || 0) + (project.materials_cost_to_date || 0)}</span>
              </div>
              {project.target_end_date && (
                <div className="flex items-center gap-1 whitespace-nowrap">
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
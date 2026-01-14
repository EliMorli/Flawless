import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  User,
  Calendar,
  MapPin,
  FileText,
  Download
} from "lucide-react";
import { format, differenceInHours, differenceInMinutes, parseISO, isWithinInterval, startOfDay, endOfDay } from "date-fns";

export default function ReportsPage() {
  const [dateFrom, setDateFrom] = useState(format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTechnician, setSelectedTechnician] = useState('all');

  const { data: dispatches = [] } = useQuery({
    queryKey: ['dispatches'],
    queryFn: () => base44.entities.Dispatch.list('-completion_time'),
    initialData: [],
  });

  const { data: scheduleEvents = [] } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => base44.entities.Schedule.list(),
    initialData: [],
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    initialData: [],
  });

  const { data: leads = [] } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: [],
  });

  const { data: expenses = [] } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => base44.entities.Expense.list(),
    initialData: [],
  });

  const { data: changeOrders = [] } = useQuery({
    queryKey: ['changeOrders'],
    queryFn: () => base44.entities.ChangeOrder.list(),
    initialData: [],
  });

  // Filter dispatches by date range and technician
  const filteredDispatches = useMemo(() => {
    return dispatches.filter(dispatch => {
      // Date filter
      const completionDate = dispatch.completion_time ? parseISO(dispatch.completion_time) : null;
      const dateMatch = completionDate 
        ? isWithinInterval(completionDate, {
            start: startOfDay(parseISO(dateFrom)),
            end: endOfDay(parseISO(dateTo))
          })
        : false;

      // Technician filter
      const techMatch = selectedTechnician === 'all' || dispatch.technician_email === selectedTechnician;

      return dateMatch && techMatch;
    });
  }, [dispatches, dateFrom, dateTo, selectedTechnician]);

  // Get unique technicians
  const technicians = useMemo(() => {
    const techs = new Set(dispatches.map(d => d.technician_email).filter(Boolean));
    return Array.from(techs).sort();
  }, [dispatches]);

  // Lead conversion metrics
  const leadMetrics = useMemo(() => {
    const totalLeads = leads.length;
    const wonLeads = leads.filter(l => l.status === 'Won').length;
    const lostLeads = leads.filter(l => l.status === 'Lost').length;
    const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : 0;

    const leadsBySource = leads.reduce((acc, lead) => {
      acc[lead.lead_source] = (acc[lead.lead_source] || 0) + 1;
      return acc;
    }, {});

    const leadConversionData = Object.keys(leadsBySource).map(source => ({
      source,
      total: leadsBySource[source],
      won: leads.filter(l => l.lead_source === source && l.status === 'Won').length,
    }));

    return { totalLeads, wonLeads, lostLeads, conversionRate, leadConversionData };
  }, [leads]);

  // Project profitability
  const projectProfitability = useMemo(() => {
    return projects.map(project => {
      const projectExpenses = expenses.filter(e => e.project_id === project.id);
      const totalExpenses = projectExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
      
      const projectChangeOrders = changeOrders.filter(co => co.project_id === project.id && co.status === 'Approved');
      const totalChangeOrders = projectChangeOrders.reduce((sum, co) => sum + (co.amount || 0), 0);
      
      const totalRevenue = (project.contract_total || 0) + totalChangeOrders;
      const profit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(1) : 0;
      
      return {
        name: project.project_name || 'Unnamed',
        revenue: totalRevenue,
        expenses: totalExpenses,
        profit,
        profitMargin: parseFloat(profitMargin),
        stage: project.stage
      };
    }).filter(p => p.revenue > 0).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }, [projects, expenses, changeOrders]);

  // Calculate metrics
  const metrics = useMemo(() => {
    const completed = filteredDispatches.filter(d => d.dispatch_status === 'Complete');
    const totalJobs = completed.length;

    // Average completion time (from arrival to completion)
    const completionTimes = completed
      .filter(d => d.arrival_time && d.completion_time)
      .map(d => differenceInMinutes(parseISO(d.completion_time), parseISO(d.arrival_time)));
    
    const avgCompletionTime = completionTimes.length > 0
      ? completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length
      : 0;

    // Average response time (from assigned to acknowledged)
    const responseTimes = completed
      .filter(d => d.assigned_time && d.acknowledged_time)
      .map(d => differenceInMinutes(parseISO(d.acknowledged_time), parseISO(d.assigned_time)));
    
    const avgResponseTime = responseTimes.length > 0
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      : 0;

    // Average travel time (from acknowledged to arrival)
    const travelTimes = completed
      .filter(d => d.en_route_time && d.arrival_time)
      .map(d => differenceInMinutes(parseISO(d.arrival_time), parseISO(d.en_route_time)));
    
    const avgTravelTime = travelTimes.length > 0
      ? travelTimes.reduce((a, b) => a + b, 0) / travelTimes.length
      : 0;

    // Completion rate (completed vs all statuses)
    const allInRange = dispatches.filter(d => {
      const assignedDate = d.assigned_time ? parseISO(d.assigned_time) : null;
      return assignedDate ? isWithinInterval(assignedDate, {
        start: startOfDay(parseISO(dateFrom)),
        end: endOfDay(parseISO(dateTo))
      }) : false;
    });
    
    const completionRate = allInRange.length > 0 
      ? (completed.length / allInRange.length) * 100 
      : 0;

    return {
      totalJobs,
      avgCompletionTime,
      avgResponseTime,
      avgTravelTime,
      completionRate,
    };
  }, [filteredDispatches, dispatches, dateFrom, dateTo]);

  // Technician performance breakdown
  const technicianPerformance = useMemo(() => {
    const techStats = {};
    
    filteredDispatches.forEach(dispatch => {
      const email = dispatch.technician_email;
      if (!email) return;

      if (!techStats[email]) {
        techStats[email] = {
          name: email,
          completed: 0,
          totalTime: 0,
          count: 0,
        };
      }

      if (dispatch.dispatch_status === 'Complete') {
        techStats[email].completed++;
        
        if (dispatch.arrival_time && dispatch.completion_time) {
          const minutes = differenceInMinutes(parseISO(dispatch.completion_time), parseISO(dispatch.arrival_time));
          techStats[email].totalTime += minutes;
          techStats[email].count++;
        }
      }
    });

    return Object.values(techStats).map(tech => ({
      ...tech,
      avgTime: tech.count > 0 ? tech.totalTime / tech.count : 0,
    })).sort((a, b) => b.completed - a.completed);
  }, [filteredDispatches]);

  // Job status distribution
  const statusDistribution = useMemo(() => {
    const counts = {};
    filteredDispatches.forEach(d => {
      counts[d.dispatch_status] = (counts[d.dispatch_status] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({
      status,
      count,
    }));
  }, [filteredDispatches]);

  // Common issues/notes analysis
  const commonIssues = useMemo(() => {
    const keywords = {};
    
    filteredDispatches
      .filter(d => d.notes && d.dispatch_status === 'Complete')
      .forEach(d => {
        const words = d.notes.toLowerCase()
          .split(/\W+/)
          .filter(w => w.length > 4 && !['about', 'there', 'would', 'could', 'should', 'where', 'which', 'those', 'these'].includes(w));
        
        words.forEach(word => {
          keywords[word] = (keywords[word] || 0) + 1;
        });
      });

    return Object.entries(keywords)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));
  }, [filteredDispatches]);

  // Daily completion timeline
  const dailyTimeline = useMemo(() => {
    const dailyCounts = {};
    
    filteredDispatches
      .filter(d => d.completion_time && d.dispatch_status === 'Complete')
      .forEach(d => {
        const day = format(parseISO(d.completion_time), 'MMM d');
        dailyCounts[day] = (dailyCounts[day] || 0) + 1;
      });

    return Object.entries(dailyCounts).map(([date, jobs]) => ({
      date,
      jobs,
    }));
  }, [filteredDispatches]);

  const COLORS = ['#E5DEFF', '#D4E9F7', '#FFE5D9', '#D4F4DD', '#FFE8F0', '#FFF4D6'];

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getScheduleEvent = (scheduleId) => {
    return scheduleEvents.find(s => s.id === scheduleId);
  };

  const getProject = (projectId) => {
    return projects.find(p => p.id === projectId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="clay-shadow bg-white/60 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">Dispatch Reports</h1>
            <p className="text-sm sm:text-base text-gray-600">Analytics and performance tracking for field operations</p>
          </div>
          <Button className="clay-button rounded-[18px] border-0 bg-[#D4F4DD] hover:bg-[#C4E4CD] text-gray-800 font-semibold px-6 h-12 w-full sm:w-auto">
            <Download className="w-5 h-5 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">From Date</label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">To Date</label>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="clay-inset rounded-[16px] border-0 bg-white/50"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Technician</label>
            <Select value={selectedTechnician} onValueChange={setSelectedTechnician}>
              <SelectTrigger className="clay-inset rounded-[16px] border-0 bg-white/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Technicians</SelectItem>
                {technicians.map(tech => (
                  <SelectItem key={tech} value={tech}>{tech}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Lead Conversion Stats */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Lead Conversion</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="clay-inset bg-white/30 rounded-[16px] p-4">
            <p className="text-xs font-medium text-gray-600 mb-1">Total Leads</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">{leadMetrics.totalLeads}</p>
          </div>
          <div className="clay-inset bg-[#D4F4DD] rounded-[16px] p-4">
            <p className="text-xs font-medium text-gray-600 mb-1">Won</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#6BA583]">{leadMetrics.wonLeads}</p>
          </div>
          <div className="clay-inset bg-[#FFE8F0] rounded-[16px] p-4">
            <p className="text-xs font-medium text-gray-600 mb-1">Lost</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#E06B8F]">{leadMetrics.lostLeads}</p>
          </div>
          <div className="clay-inset bg-[#D4E9F7] rounded-[16px] p-4">
            <p className="text-xs font-medium text-gray-600 mb-1">Conversion</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">{leadMetrics.conversionRate}%</p>
          </div>
        </div>

        {leadMetrics.leadConversionData.length > 0 && (
          <div className="clay-inset bg-white/30 rounded-[18px] p-4">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Conversion by Source</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={leadMetrics.leadConversionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="source" tick={{ fill: '#666', fontSize: 11 }} />
                <YAxis tick={{ fill: '#666', fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '12px', border: 'none' }}
                />
                <Legend />
                <Bar dataKey="won" fill="#6BA583" name="Won" />
                <Bar dataKey="total" fill="#D4E9F7" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Project Profitability */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Project Profitability (Top 10)</h2>
        {projectProfitability.length > 0 ? (
          <div className="clay-inset bg-white/30 rounded-[18px] p-4">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={projectProfitability}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={100} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '12px', border: 'none' }}
                  formatter={(value) => `$${value.toLocaleString()}`}
                />
                <Legend />
                <Bar dataKey="revenue" fill="#D4E9F7" name="Revenue" />
                <Bar dataKey="expenses" fill="#FFE8F0" name="Expenses" />
                <Bar dataKey="profit" fill="#6BA583" name="Profit" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center text-gray-600 py-8 clay-inset bg-white/30 rounded-[16px]">
            No project financial data available
          </div>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
        <div className="clay-shadow bg-[#D4F4DD] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-1.5 sm:p-2">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-[#6BA583]" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600">Jobs Completed</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{metrics.totalJobs}</p>
        </div>

        <div className="clay-shadow bg-[#E5DEFF] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-1.5 sm:p-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600">Avg Job Time</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{formatTime(metrics.avgCompletionTime)}</p>
        </div>

        <div className="clay-shadow bg-[#D4E9F7] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-1.5 sm:p-2">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600">Avg Response</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{formatTime(metrics.avgResponseTime)}</p>
        </div>

        <div className="clay-shadow bg-[#FFE5D9] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-1.5 sm:p-2">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600">Avg Travel</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{formatTime(metrics.avgTravelTime)}</p>
        </div>

        <div className="clay-shadow bg-[#FFF4D6] rounded-[16px] sm:rounded-[20px] p-4 sm:p-6 col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="clay-shadow-sm bg-white/90 rounded-[12px] sm:rounded-[14px] p-1.5 sm:p-2">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600">Completion Rate</p>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-gray-800">{metrics.completionRate.toFixed(0)}%</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Technician Performance */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Technician Performance</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={technicianPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" fill="#6BA583" name="Jobs Completed" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Job Status Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ status, percent }) => `${status} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {statusDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Timeline */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Daily Completion Timeline</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dailyTimeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="jobs" stroke="#5B9BD5" strokeWidth={2} name="Jobs Completed" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Average Job Time by Technician */}
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Average Job Time by Technician</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={technicianPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip formatter={(value) => formatTime(value)} />
              <Legend />
              <Bar dataKey="avgTime" fill="#E06B8F" name="Avg Time (minutes)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Common Issues */}
      {commonIssues.length > 0 && (
        <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Common Keywords in Job Notes</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {commonIssues.map((issue, index) => (
              <div 
                key={issue.word}
                className="clay-button rounded-[14px] sm:rounded-[16px] p-3 sm:p-4 text-center"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              >
                <p className="text-xs sm:text-sm font-medium text-gray-600 mb-1 capitalize break-words">{issue.word}</p>
                <p className="text-xl sm:text-2xl font-bold text-gray-800">{issue.count}</p>
                <p className="text-[10px] sm:text-xs text-gray-600 mt-1">mentions</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Job List */}
      <div className="clay-shadow bg-white/60 rounded-[20px] sm:rounded-[24px] p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">Completed Jobs Detail</h2>
        <div className="space-y-3">
          {filteredDispatches
            .filter(d => d.dispatch_status === 'Complete')
            .slice(0, 10)
            .map((dispatch) => {
              const scheduleEvent = getScheduleEvent(dispatch.schedule_id);
              const project = getProject(dispatch.project_id);
              const jobTime = dispatch.arrival_time && dispatch.completion_time
                ? differenceInMinutes(parseISO(dispatch.completion_time), parseISO(dispatch.arrival_time))
                : 0;

              return (
                <div key={dispatch.id} className="clay-button bg-[#F9FAFB] rounded-[14px] sm:rounded-[16px] p-3 sm:p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
                        <h3 className="text-sm sm:text-base font-semibold text-gray-800 break-words">
                          {project?.project_name || scheduleEvent?.title || 'Job'}
                        </h3>
                        <span className="clay-shadow-sm bg-[#D4F4DD] rounded-[8px] sm:rounded-[10px] px-2 py-1 text-[10px] sm:text-xs font-semibold text-gray-700 self-start sm:self-auto whitespace-nowrap">
                          Complete
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          <User className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600 flex-shrink-0" />
                          <span className="text-gray-700 break-all">{dispatch.technician_email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600 flex-shrink-0" />
                          <span className="text-gray-700">
                            {dispatch.completion_time ? format(parseISO(dispatch.completion_time), 'MMM d, h:mm a') : 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600 flex-shrink-0" />
                          <span className="text-gray-700">{formatTime(jobTime)}</span>
                        </div>
                        {scheduleEvent?.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600 flex-shrink-0" />
                            <span className="text-gray-700 truncate">{scheduleEvent.location}</span>
                          </div>
                        )}
                      </div>
                      {dispatch.notes && (
                        <div className="mt-2 flex items-start gap-2">
                          <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 mt-0.5 flex-shrink-0" />
                          <p className="text-[10px] sm:text-xs text-gray-600 italic break-words">{dispatch.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
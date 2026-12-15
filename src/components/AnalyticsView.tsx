import React, { useEffect, useState } from 'react';
import { AnalyticsData } from '../types';
import { api } from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Download, AlertCircle, Clock, CheckCircle2, ShieldAlert, BarChart3 } from 'lucide-react';

interface AnalyticsViewProps {
  onRefresh?: () => void;
}

const PRIORITY_COLORS: Record<string, string> = {
  High: '#EF4444',
  Medium: '#F59E0B',
  Low: '#64748B'
};

const CATEGORY_COLORS = [
  '#2563EB', '#0D9488', '#D97706', '#7C3AED', 
  '#0284C7', '#EA580C', '#4F46E5', '#64748B'
];

export const AnalyticsView: React.FC<AnalyticsViewProps> = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.getAnalytics();
      setData(res);
    } catch (e) {
      console.error('Failed to load analytics:', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="p-8 text-center text-slate-400">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Loading analytics engine metrics...
      </div>
    );
  }

  const { summary, categoryData, priorityData, blockData, departmentData } = data;

  return (
    <div className="space-y-6">
      
      {/* Header with Export */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            Hostel Maintenance Analytics & Model Performance
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Empirical breakdown of {summary.total} total logged complaints, department throughput, and resolution SLAs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={api.getExportCSVUrl()}
            download="hostelfix_complaints_ledger.csv"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export Complaints CSV
          </a>
        </div>
      </div>

      {/* KPI Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">Total Grievances</div>
          <div className="text-xl font-bold font-mono text-slate-900 tabular-nums mt-1">
            {summary.total}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Database records</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">Pending Triage</div>
          <div className="text-xl font-bold font-mono text-amber-600 tabular-nums mt-1">
            {summary.pending}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">{Math.round((summary.pending / summary.total) * 100)}% of queue</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">In Progress</div>
          <div className="text-xl font-bold font-mono text-blue-600 tabular-nums mt-1">
            {summary.inProgress}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Technicians assigned</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">Resolved Complaints</div>
          <div className="text-xl font-bold font-mono text-emerald-600 tabular-nums mt-1">
            {summary.resolved}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">{Math.round((summary.resolved / summary.total) * 100)}% resolution rate</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">Avg Resolution Time</div>
          <div className="text-xl font-bold font-mono text-indigo-600 tabular-nums mt-1">
            {summary.avgResolutionHours}h
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Intake to fix</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">Safety Rule Alerts</div>
          <div className="text-xl font-bold font-mono text-red-600 tabular-nums mt-1">
            {summary.safetyAlerts}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Auto-escalated High</div>
        </div>
      </div>

      {/* Primary Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Category Breakdown Bar Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Category Distribution (8 Taxonomy Classes)
              </h3>
              <p className="text-[11px] text-slate-500">Complaint volumes classified by TF-IDF model</p>
            </div>
            <BarChart3 className="w-4 h-4 text-slate-400" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                <XAxis 
                  dataKey="name" 
                  angle={-35} 
                  textAnchor="end" 
                  interval={0} 
                  tick={{ fontSize: 10, fill: '#64748B' }} 
                />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                <Tooltip 
                  formatter={(value: any) => [`${value} complaints`, 'Count']}
                  contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#E2E8F0' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Distribution Pie Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Urgency Priority Triage Split
              </h3>
              <p className="text-[11px] text-slate-500">High (&lt;2h) vs Medium (&lt;24h) vs Low (&lt;72h)</p>
            </div>
            <AlertCircle className="w-4 h-4 text-slate-400" />
          </div>

          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#64748B'} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any, name: any) => [`${value} tickets`, `${name} Priority`]}
                  contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#E2E8F0' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  formatter={(value) => <span className="text-xs text-slate-700 font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Secondary Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Hostel Block Heatmap */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Hostel Accommodation Density
            </h3>
            <p className="text-[11px] text-slate-500">Incident count across hostel residential wings</p>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={blockData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#E2E8F0' }} />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Workload & Resolution Efficiency Table */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="mb-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Department Workload & Turnaround
            </h3>
            <p className="text-[11px] text-slate-500">Dispatched tickets and resolution percentage</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 font-semibold border-b border-slate-100">
                <tr>
                  <th className="pb-2">Department</th>
                  <th className="pb-2 text-right">Total</th>
                  <th className="pb-2 text-right">Resolved</th>
                  <th className="pb-2 text-right">Active</th>
                  <th className="pb-2 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {departmentData.map(d => (
                  <tr key={d.name} className="hover:bg-slate-50/50">
                    <td className="py-2 font-sans font-medium text-slate-800">{d.name}</td>
                    <td className="py-2 text-right text-slate-600">{d.total}</td>
                    <td className="py-2 text-right text-emerald-600">{d.resolved}</td>
                    <td className="py-2 text-right text-amber-600">{d.pending}</td>
                    <td className="py-2 text-right font-bold text-slate-900">{d.resolutionRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

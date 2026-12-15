import React, { useEffect, useState } from 'react';
import { ComplaintRecord } from '../types';
import { api } from '../services/api';
import { ComplaintTable } from '../components/ComplaintTable';
import { AnalyticsView } from '../components/AnalyticsView';
import { ShieldCheck, Brain, Database, Download } from 'lucide-react';

interface AdminDashboardProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  onOpenModelPlayground: () => void;
  onOpenDatasetManager: () => void;
  refreshTrigger: number;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  activeTab,
  setActiveTab,
  onSelectComplaint,
  onOpenModelPlayground,
  onOpenDatasetManager,
  refreshTrigger
}) => {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComplaints();
  }, [refreshTrigger]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.getAllComplaints();
      setComplaints(res.complaints);
    } catch (e) {
      console.error('Failed to load admin complaints:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Admin Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Hostel Administration & Chief Warden Console
          </div>
          <h1 className="text-lg font-bold text-slate-900 mt-0.5">
            Campus Grievance Triage & Oversight
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Centralized ledger with AI classification, human override controls, and multi-department dispatch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenModelPlayground}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <Brain className="w-3.5 h-3.5 text-blue-600" />
            Inspect ML Models
          </button>

          <button
            onClick={onOpenDatasetManager}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-indigo-600" />
            Retrain Dataset
          </button>

          <a
            href={api.getExportCSVUrl()}
            download="hostelfix_complaints_ledger.csv"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {/* Segmented View Switcher */}
      <div className="flex border-b border-slate-200 gap-6 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('admin-ledger')}
          className={`py-3 border-b-2 transition-colors ${
            activeTab === 'admin-ledger'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          All Complaints Ledger ({complaints.length})
        </button>
        <button
          onClick={() => setActiveTab('admin-analytics')}
          className={`py-3 border-b-2 transition-colors ${
            activeTab === 'admin-analytics'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Analytics & SLA Performance
        </button>
      </div>

      {/* Body Views */}
      {activeTab === 'admin-analytics' ? (
        <AnalyticsView onRefresh={loadComplaints} />
      ) : (
        loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400">
            Loading master complaints database...
          </div>
        ) : (
          <ComplaintTable
            complaints={complaints}
            onSelectComplaint={onSelectComplaint}
            title="Master Complaints Database"
            subtitle="Full hostel records with NLP category predictions, priority levels, and live filters"
          />
        )
      )}

    </div>
  );
};

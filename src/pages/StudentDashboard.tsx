import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ComplaintRecord } from '../types';
import { ComplaintTable } from '../components/ComplaintTable';
import { PlusCircle, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface StudentDashboardProps {
  onOpenNewComplaint: () => void;
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  refreshTrigger: number;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  onOpenNewComplaint,
  onSelectComplaint,
  refreshTrigger
}) => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComplaints();
  }, [user?.email, refreshTrigger]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const list = await api.getMyComplaints(user?.email || 'arun.kumar@hostel.edu', user?.full_name);
      setComplaints(list);
    } catch (e) {
      console.error('Failed to load student complaints:', e);
    } finally {
      setLoading(false);
    }
  };

  const pendingCount = complaints.filter(c => c.status === 'pending').length;
  const inProgressCount = complaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
            Student Resident Portal
          </div>
          <h1 className="text-lg font-bold text-slate-900 mt-0.5">
            Welcome back, {user?.full_name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Assigned to {user?.hostel_block || 'Block A'} · Room {user?.room_number || '204'}. Submit maintenance requests with automatic NLP triage.
          </p>
        </div>

        <div>
          <button
            onClick={onOpenNewComplaint}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            File New Complaint
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">My Total Complaints</div>
          <div className="text-xl font-bold font-mono text-slate-900 tabular-nums mt-1">
            {complaints.length}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Lifetime filed</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">Pending Triage</div>
          <div className="text-xl font-bold font-mono text-amber-600 tabular-nums mt-1">
            {pendingCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Awaiting assignment</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">In Progress</div>
          <div className="text-xl font-bold font-mono text-blue-600 tabular-nums mt-1">
            {inProgressCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Work order active</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">Resolved</div>
          <div className="text-xl font-bold font-mono text-emerald-600 tabular-nums mt-1">
            {resolvedCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Closed tickets</div>
        </div>
      </div>

      {/* Complaints Table */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400">
          Loading personal complaints...
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No active complaints logged</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Everything looks nominal in your room! If you experience water, electrical, Wi-Fi, or plumbing issues, click below to submit a ticket.
          </p>
          <button
            onClick={onOpenNewComplaint}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            File First Maintenance Complaint
          </button>
        </div>
      ) : (
        <ComplaintTable
          complaints={complaints}
          onSelectComplaint={onSelectComplaint}
          title="My Maintenance Requests"
          subtitle="Real-time status tracking, NLP model classifications, and resolution logs"
        />
      )}

    </div>
  );
};

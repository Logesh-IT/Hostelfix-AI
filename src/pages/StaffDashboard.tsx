import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ComplaintRecord } from '../types';
import { ComplaintTable } from '../components/ComplaintTable';
import { 
  Wrench, CheckCircle2, Clock, AlertTriangle, ShieldAlert, 
  Play, Check, RefreshCw, Send, MapPin, User, ArrowRight
} from 'lucide-react';

interface StaffDashboardProps {
  onSelectComplaint: (complaint: ComplaintRecord) => void;
  refreshTrigger: number;
}

export const StaffDashboard: React.FC<StaffDashboardProps> = ({
  onSelectComplaint,
  refreshTrigger
}) => {
  const { user } = useAuth();
  const [selectedDept, setSelectedDept] = useState(user?.department || 'Electrical Maintenance');
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [workNotes, setWorkNotes] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'in_progress' | 'resolved'>('all');

  // Sync selectedDept whenever active user changes
  useEffect(() => {
    if (user?.department) {
      setSelectedDept(user.department);
    }
  }, [user?.department]);

  useEffect(() => {
    loadDepartmentQueue();
  }, [selectedDept, refreshTrigger]);

  const loadDepartmentQueue = async () => {
    try {
      setLoading(true);
      const list = await api.getStaffComplaints(selectedDept);
      setComplaints(list);
    } catch (e) {
      console.error('Failed to load staff complaints:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (complaintId: string, newStatus: string) => {
    try {
      setUpdatingId(complaintId);
      const note = workNotes[complaintId] || (newStatus === 'resolved' ? 'Work completed and verified by technician.' : 'Repair started.');
      const staffName = user?.full_name || 'Field Technician';

      const updated = await api.updateComplaintStaff(complaintId, {
        status: newStatus,
        remarks: note,
        staff_name: staffName
      });

      // Update in local state immediately
      setComplaints(prev => prev.map(c => (c.id === updated.id || c.reference_id === updated.reference_id) ? updated : c));
      
      setActionSuccessMsg(`Ticket ${updated.reference_id} successfully marked as ${newStatus.toUpperCase()}`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update work order');
    } finally {
      setUpdatingId(null);
    }
  };

  const DEPARTMENTS = [
    'Electrical Maintenance',
    'Plumbing Department',
    'Water Maintenance',
    'IT Support',
    'Housekeeping',
    'General Maintenance',
    'Administrator Review',
    'all'
  ];

  const pendingCount = complaints.filter(c => c.status === 'pending').length;
  const inProgressCount = complaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;
  const highPriorityCount = complaints.filter(c => c.priority === 'High').length;

  const filteredComplaints = complaints.filter(c => {
    if (activeTab === 'all') return true;
    return c.status === activeTab;
  });

  return (
    <div className="space-y-6">
      
      {/* Top Staff Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
            <Wrench className="w-4 h-4" />
            Maintenance Operations & Field Technician Desk
          </div>
          <h1 className="text-lg font-bold text-slate-900 mt-0.5">
            {selectedDept === 'all' ? 'All Departments' : selectedDept} Work Orders
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Technician: <span className="font-semibold text-slate-800">{user?.full_name || 'Staff User'}</span> · Update ticket status directly with 1-click actions below.
          </p>
        </div>

        {/* Department Switcher & Refresh */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Department:</span>
          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white text-slate-800 shadow-xs focus:ring-2 focus:ring-blue-500"
          >
            {DEPARTMENTS.map(d => (
              <option key={d} value={d}>
                {d === 'all' ? 'All Departments Combined' : d}
              </option>
            ))}
          </select>

          <button
            onClick={loadDepartmentQueue}
            disabled={loading}
            title="Refresh queue"
            className="p-2 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionSuccessMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveTab('all')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            activeTab === 'all' ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300'
          }`}
        >
          <div className={`text-[11px] font-medium ${activeTab === 'all' ? 'text-slate-300' : 'text-slate-500'}`}>Department Total</div>
          <div className="text-xl font-bold font-mono tabular-nums mt-1">
            {complaints.length}
          </div>
          <div className={`text-[10px] mt-0.5 ${activeTab === 'all' ? 'text-slate-400' : 'text-slate-400'}`}>All work orders</div>
        </button>

        <button
          onClick={() => setActiveTab('pending')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            activeTab === 'pending' ? 'bg-amber-600 text-white border-amber-600 shadow-sm' : 'bg-white border-slate-200 text-slate-900 hover:border-amber-300'
          }`}
        >
          <div className={`text-[11px] font-medium ${activeTab === 'pending' ? 'text-amber-100' : 'text-slate-500'}`}>Pending Action</div>
          <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${activeTab === 'pending' ? 'text-white' : 'text-amber-600'}`}>
            {pendingCount}
          </div>
          <div className={`text-[10px] mt-0.5 ${activeTab === 'pending' ? 'text-amber-200' : 'text-slate-400'}`}>Click to filter pending</div>
        </button>

        <button
          onClick={() => setActiveTab('in_progress')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            activeTab === 'in_progress' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300'
          }`}
        >
          <div className={`text-[11px] font-medium ${activeTab === 'in_progress' ? 'text-blue-100' : 'text-slate-500'}`}>In Progress</div>
          <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${activeTab === 'in_progress' ? 'text-white' : 'text-blue-600'}`}>
            {inProgressCount}
          </div>
          <div className={`text-[10px] mt-0.5 ${activeTab === 'in_progress' ? 'text-blue-200' : 'text-slate-400'}`}>Repairs underway</div>
        </button>

        <button
          onClick={() => setActiveTab('resolved')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            activeTab === 'resolved' ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-white border-slate-200 text-slate-900 hover:border-emerald-300'
          }`}
        >
          <div className={`text-[11px] font-medium ${activeTab === 'resolved' ? 'text-emerald-100' : 'text-slate-500'}`}>Resolved</div>
          <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${activeTab === 'resolved' ? 'text-white' : 'text-emerald-600'}`}>
            {resolvedCount}
          </div>
          <div className={`text-[10px] mt-0.5 ${activeTab === 'resolved' ? 'text-emerald-200' : 'text-slate-400'}`}>Completed tickets</div>
        </button>
      </div>

      {/* Technician Action Cards Strip - Direct 1-Click Field Updates */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-amber-600" />
              Field Technician Rapid Status Console
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Update repair status and add work order notes directly without opening dialogs.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
            Showing: {filteredComplaints.length} tickets
          </span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            Loading technician assignments...
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No complaints found in this status category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredComplaints.slice(0, 10).map(c => {
              const isUpdating = updatingId === c.id;
              return (
                <div 
                  key={c.id} 
                  className={`p-4 rounded-xl border transition-all ${
                    c.status === 'resolved' ? 'border-emerald-200 bg-emerald-50/20' :
                    c.status === 'in_progress' ? 'border-blue-200 bg-blue-50/20' :
                    'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                        {c.reference_id}
                      </span>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        c.priority === 'High' ? 'bg-red-100 text-red-800' :
                        c.priority === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {c.priority} Priority
                      </span>
                    </div>

                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded uppercase ${
                      c.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' :
                      c.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {c.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 mt-2 line-clamp-1">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {c.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1 truncate">
                      <User className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="font-medium text-slate-700 truncate">{c.student_name}</span>
                    </div>
                    <div className="flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="font-medium text-slate-700 truncate">{c.location_details}</span>
                    </div>
                  </div>

                  {/* Technician Notes & Action Buttons */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2">
                    <input
                      type="text"
                      value={workNotes[c.id] || ''}
                      onChange={e => setWorkNotes(prev => ({ ...prev, [c.id]: e.target.value }))}
                      placeholder={c.resolution_remarks || "Add work note (e.g., Replaced valve, tested pressure)..."}
                      className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 placeholder-slate-400"
                    />

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <button
                        onClick={() => onSelectComplaint(c)}
                        className="text-[11px] text-slate-500 hover:text-slate-800 underline flex items-center gap-0.5"
                      >
                        Full Audit <ArrowRight className="w-3 h-3" />
                      </button>

                      <div className="flex items-center gap-1.5">
                        {c.status !== 'in_progress' && c.status !== 'resolved' && (
                          <button
                            onClick={() => handleUpdateStatus(c.id, 'in_progress')}
                            disabled={isUpdating}
                            className="px-2.5 py-1 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors flex items-center gap-1 shadow-2xs disabled:opacity-50"
                          >
                            <Play className="w-3 h-3" />
                            {isUpdating ? 'Updating...' : 'Start Work'}
                          </button>
                        )}

                        {c.status !== 'resolved' && (
                          <button
                            onClick={() => handleUpdateStatus(c.id, 'resolved')}
                            disabled={isUpdating}
                            className="px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded transition-colors flex items-center gap-1 shadow-2xs disabled:opacity-50"
                          >
                            <Check className="w-3 h-3" />
                            {isUpdating ? 'Updating...' : 'Mark Resolved'}
                          </button>
                        )}

                        {c.status === 'resolved' && (
                          <button
                            onClick={() => handleUpdateStatus(c.id, 'in_progress')}
                            disabled={isUpdating}
                            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                          >
                            Reopen Ticket
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full Complaints Table */}
      <ComplaintTable
        complaints={filteredComplaints}
        onSelectComplaint={onSelectComplaint}
        title={`${selectedDept === 'all' ? 'All' : selectedDept} Detailed Ledger`}
        subtitle="Click any row to open full technical classification & timeline log"
      />

    </div>
  );
};

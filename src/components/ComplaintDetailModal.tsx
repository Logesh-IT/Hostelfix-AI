import React, { useState } from 'react';
import { ComplaintRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  X, CheckCircle, Clock, ShieldAlert, Sparkles, 
  User, Building2, MapPin, Calendar, Star, RotateCcw, Wrench
} from 'lucide-react';

interface ComplaintDetailModalProps {
  complaint: ComplaintRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updated: ComplaintRecord) => void;
}

export const ComplaintDetailModal: React.FC<ComplaintDetailModalProps> = ({
  complaint,
  isOpen,
  onClose,
  onUpdated
}) => {
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  // Admin overrides
  const [selectedStatus, setSelectedStatus] = useState<string>(complaint?.status || 'pending');
  const [selectedCategory, setSelectedCategory] = useState<string>(complaint?.category || 'Other');
  const [selectedPriority, setSelectedPriority] = useState<string>(complaint?.priority || 'Medium');
  const [selectedDept, setSelectedDept] = useState<string>(complaint?.department || 'General Maintenance');
  const [adminRemarks, setAdminRemarks] = useState('');

  // Student Feedback & Reopen
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [isReopening, setIsReopening] = useState(false);

  if (!isOpen || !complaint) return null;

  const isAdmin = user?.role === 'admin';
  const isStaff = user?.role === 'staff';
  const isOwnerStudent = user?.role === 'student' && user?.email.toLowerCase() === complaint.student_email.toLowerCase();

  const handleAdminSave = async () => {
    setIsSaving(true);
    try {
      const updated = await api.updateComplaintAdmin(complaint.id, {
        status: selectedStatus,
        category: selectedCategory,
        priority: selectedPriority,
        department: selectedDept,
        remarks: adminRemarks || undefined,
        admin_name: user?.full_name || 'Administrator'
      });
      onUpdated(updated);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Update failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleStaffStatusUpdate = async (status: string) => {
    setIsSaving(true);
    try {
      const updated = await api.updateComplaintStaff(complaint.id, {
        status,
        remarks: adminRemarks || `Technician updated ticket to ${status}`,
        staff_name: user?.full_name || 'Maintenance Staff'
      });
      onUpdated(updated);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Staff update failed');
    } finally {
      setIsSaving(false);
    }
  };

  const handleStudentFeedback = async () => {
    setIsSaving(true);
    try {
      const updated = await api.submitFeedback(complaint.id, {
        rating: feedbackRating,
        comments: feedbackComments,
        is_reopened: isReopening
      });
      onUpdated(updated);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Feedback failed');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-slate-200 text-slate-800 rounded">
              {complaint.reference_id}
            </span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded ${
              complaint.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' :
              complaint.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
              complaint.status === 'rejected' ? 'bg-slate-200 text-slate-700' :
              'bg-amber-100 text-amber-800'
            }`}>
              {complaint.status.replace('_', ' ').toUpperCase()}
            </span>
            {complaint.safety_alert && (
              <span className="text-xs font-semibold px-2 py-0.5 bg-red-100 text-red-800 rounded flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                SAFETY HAZARD
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Main Title and Narrative */}
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-snug">
              {complaint.title}
            </h1>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              {complaint.description}
            </p>
          </div>

          {/* Student & Location Details Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                <User className="w-3.5 h-3.5" /> Reporter
              </span>
              <span className="font-semibold text-slate-800">{complaint.student_name}</span>
              <div className="text-[11px] text-slate-500 truncate">{complaint.student_email}</div>
            </div>

            <div>
              <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                <Building2 className="w-3.5 h-3.5" /> Hostel Block
              </span>
              <span className="font-semibold text-slate-800">{complaint.hostel_block}</span>
            </div>

            <div>
              <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                <MapPin className="w-3.5 h-3.5" /> Location
              </span>
              <span className="font-semibold text-slate-800 truncate block">{complaint.location_details}</span>
            </div>

            <div>
              <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                <Calendar className="w-3.5 h-3.5" /> Date Logged
              </span>
              <span className="font-semibold text-slate-800 font-mono">
                {complaint.created_at.slice(0, 10)}
              </span>
            </div>
          </div>

          {/* AI / NLP Decision Explainability Panel */}
          <div className="bg-blue-50/50 border border-blue-200/80 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-blue-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-blue-600" />
                NLP Model Classification & Triage Audit
              </span>
              <span className="text-[11px] font-mono text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded">
                Pipeline: TF-IDF + Logistic Regression
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
              <div className="bg-white p-2.5 rounded border border-blue-100">
                <div className="text-slate-500 text-[11px]">Category Prediction</div>
                <div className="font-semibold text-slate-900 mt-0.5">{complaint.predicted_category}</div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  Confidence: {Math.round(complaint.category_confidence * 100)}%
                </div>
              </div>

              <div className="bg-white p-2.5 rounded border border-blue-100">
                <div className="text-slate-500 text-[11px]">Priority Model</div>
                <div className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${
                    complaint.priority === 'High' ? 'bg-red-500' :
                    complaint.priority === 'Medium' ? 'bg-amber-500' : 'bg-slate-400'
                  }`} />
                  {complaint.predicted_priority}
                </div>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                  Confidence: {Math.round(complaint.priority_confidence * 100)}%
                </div>
              </div>

              <div className="bg-white p-2.5 rounded border border-blue-100">
                <div className="text-slate-500 text-[11px]">Department Dispatch</div>
                <div className="font-semibold text-slate-900 mt-0.5 truncate">{complaint.department}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Direct Routing</div>
              </div>
            </div>

            {complaint.safety_alert && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-900 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Emergency Safety Override:</span>
                  <span className="ml-1 text-red-800">
                    Rule triggered by hazard keyword pattern ({complaint.safety_hazard_type || 'CRITICAL_RISK'}). Auto-escalated to HIGH priority.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Status Timeline */}
          <div>
            <h3 className="text-xs font-semibold text-slate-800 uppercase tracking-wider mb-3">
              Lifecycle Event History & Resolution Progress
            </h3>
            <div className="space-y-3 pl-2 border-l-2 border-slate-200">
              {complaint.status_history.map((hist, idx) => (
                <div key={idx} className="relative pl-4 text-xs">
                  <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 border-2 border-white" />
                  <div className="flex items-center gap-2 text-slate-500">
                    <span className="font-semibold text-slate-800">{hist.changed_by_name}</span>
                    <span>·</span>
                    <span className="font-mono">{hist.timestamp.slice(0, 16).replace('T', ' ')}</span>
                  </div>
                  <p className="text-slate-700 mt-0.5">{hist.remarks}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Resolution Remarks if resolved */}
          {complaint.status === 'resolved' && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs space-y-1">
              <div className="font-semibold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Resolution Confirmation
              </div>
              <p className="text-emerald-800">
                {complaint.resolution_remarks || 'Maintenance work completed and verified.'}
              </p>
              {complaint.resolution_time_hours && (
                <div className="text-[11px] text-emerald-700 font-mono pt-1">
                  Turnaround Time: {complaint.resolution_time_hours} hours from intake.
                </div>
              )}
            </div>
          )}

          {/* Student Feedback / Reopening Section */}
          {isOwnerStudent && complaint.status === 'resolved' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <h4 className="text-xs font-semibold text-slate-800">Student Satisfaction Feedback</h4>
              {complaint.feedback ? (
                <div className="text-xs text-slate-700">
                  <div className="flex items-center gap-1 text-amber-500 mb-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className={`w-3.5 h-3.5 ${star <= complaint.feedback!.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                    ))}
                    <span className="text-slate-600 font-medium ml-1">Rating: {complaint.feedback.rating}/5</span>
                  </div>
                  <p className="italic">"{complaint.feedback.comments || 'No comment provided'}"</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">Rate repair quality:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFeedbackRating(star)}
                          className="p-1 hover:scale-110 transition-transform"
                        >
                          <Star className={`w-4 h-4 ${star <= feedbackRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={feedbackComments}
                    onChange={e => setFeedbackComments(e.target.value)}
                    placeholder="Optional remarks (e.g., Cleaned up thoroughly, polite staff)"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isReopening}
                        onChange={e => setIsReopening(e.target.checked)}
                        className="rounded text-blue-600"
                      />
                      <span>Issue persists (Reopen complaint)</span>
                    </label>

                    <button
                      onClick={handleStudentFeedback}
                      disabled={isSaving}
                      className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded hover:bg-slate-800 transition-colors"
                    >
                      {isReopening ? 'Submit & Reopen Ticket' : 'Submit Feedback'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Admin Management & Override Controls */}
          {isAdmin && (
            <div className="p-4 bg-slate-50 border border-slate-300 rounded-lg space-y-4">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-indigo-600" />
                Administrative Triage & Override Controls
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={e => setSelectedStatus(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-medium"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Override Category</label>
                  <select
                    value={selectedCategory}
                    onChange={e => setSelectedCategory(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="Water Supply">Water Supply</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Wi-Fi / Internet">Wi-Fi / Internet</option>
                    <option value="Cleaning and Hygiene">Cleaning and Hygiene</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Furniture Maintenance">Furniture Maintenance</option>
                    <option value="Bathroom Maintenance">Bathroom Maintenance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Override Priority</label>
                  <select
                    value={selectedPriority}
                    onChange={e => setSelectedPriority(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Reassign Department</label>
                  <select
                    value={selectedDept}
                    onChange={e => setSelectedDept(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="Water Maintenance">Water Maintenance</option>
                    <option value="Electrical Maintenance">Electrical Maintenance</option>
                    <option value="IT Support">IT Support</option>
                    <option value="Housekeeping">Housekeeping</option>
                    <option value="Plumbing Department">Plumbing Department</option>
                    <option value="General Maintenance">General Maintenance</option>
                    <option value="Administrator Review">Administrator Review</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Administrative / Resolution Remarks
                </label>
                <input
                  type="text"
                  value={adminRemarks}
                  onChange={e => setAdminRemarks(e.target.value)}
                  placeholder="e.g., Electrician dispatched with replacement capacitor. Work completed."
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleAdminSave}
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                >
                  {isSaving ? 'Updating...' : 'Save Administrative Updates'}
                </button>
              </div>
            </div>
          )}

          {/* Maintenance Staff Quick Status Transition */}
          {isStaff && (
            <div className="p-4 bg-slate-50 border border-slate-300 rounded-lg space-y-3">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-amber-600" />
                Technician Action Panel
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Work Notes & Resolution Remarks
                </label>
                <input
                  type="text"
                  value={adminRemarks}
                  onChange={e => setAdminRemarks(e.target.value)}
                  placeholder="e.g., Replaced washer in tap valve; tested water pressure."
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                {complaint.status !== 'in_progress' && complaint.status !== 'resolved' && (
                  <button
                    onClick={() => handleStaffStatusUpdate('in_progress')}
                    disabled={isSaving}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    Accept & Mark In Progress
                  </button>
                )}
                {complaint.status !== 'resolved' && (
                  <button
                    onClick={() => handleStaffStatusUpdate('resolved')}
                    disabled={isSaving}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 transition-colors"
                  >
                    Mark as Resolved
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

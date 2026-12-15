import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { MLPrediction, DuplicateMatch, ComplaintRecord } from '../types';
import { AlertTriangle, Sparkles, CheckCircle2, CopyCheck, ArrowRight, X, ShieldAlert, User, Mail, Building2, MapPin } from 'lucide-react';

interface SubmitComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplaintCreated: (complaint: ComplaintRecord) => void;
}

export const SubmitComplaintModal: React.FC<SubmitComplaintModalProps> = ({
  isOpen,
  onClose,
  onComplaintCreated
}) => {
  const { user } = useAuth();
  
  // Reporter details - user editable
  const [studentName, setStudentName] = useState(user?.full_name || 'Arun Kumar');
  const [studentEmail, setStudentEmail] = useState(user?.email || 'arun.kumar@hostel.edu');
  const [hostelBlock, setHostelBlock] = useState(user?.hostel_block || 'Block B');
  const [roomNumber, setRoomNumber] = useState(user?.room_number || '609');

  // Grievance content
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [duplicates, setDuplicates] = useState<DuplicateMatch[]>([]);
  const [submittedComplaint, setSubmittedComplaint] = useState<ComplaintRecord | null>(null);

  // Sync with auth user when user changes
  useEffect(() => {
    if (user) {
      setStudentName(user.full_name);
      setStudentEmail(user.email);
      if (user.hostel_block) setHostelBlock(user.hostel_block);
      if (user.room_number) setRoomNumber(user.room_number);
    }
  }, [user]);

  // Quick preset sample buttons for faculty/evaluator convenience
  const PRESET_SAMPLES = [
    { label: "Water Outage (Block B)", title: "No water in common bathroom since early morning", desc: "No water coming in common bathroom since early morning. Taps are completely dry." },
    { label: "Electrical Spark (Safety)", title: "Corridor switchboard sparking with smoke", desc: "Corridor main switchboard is sparking with burning plastic smell and smoke! Exposed wires visible." },
    { label: "Wi-Fi Drops", title: "Internet speed is extremely slow during evening hours", desc: "Internet speed is extremely slow during evening hours, unable to attend online classes or submit assignments." },
    { label: "Plumbing Drain", title: "Washbasin drain is clogged and water is not draining", desc: "Washbasin drain is clogged and dirty water is overflowing onto the bathroom floor." }
  ];

  // Live prediction when description changes
  useEffect(() => {
    if (!description.trim() || description.length < 8) {
      setPrediction(null);
      setDuplicates([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsPredicting(true);
      try {
        const [predRes, dupRes] = await Promise.all([
          api.predictComplaint(description),
          api.checkDuplicates(description, hostelBlock)
        ]);
        setPrediction(predRes);
        setDuplicates(dupRes.matches || []);
      } catch (err) {
        console.error('Prediction failed:', err);
      } finally {
        setIsPredicting(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [description, hostelBlock]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !studentName.trim()) return;

    setIsSubmitting(true);
    try {
      const locationDetails = roomNumber ? `Block ${hostelBlock.replace(/Block\s*/i, '')} - Room ${roomNumber}` : hostelBlock;
      const created = await api.submitComplaint({
        title,
        description,
        hostel_block: hostelBlock,
        location_details: locationDetails,
        student_id: user?.id || `usr-student-${Date.now()}`,
        student_name: studentName.trim(),
        student_email: studentEmail.trim() || `${studentName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@hostel.edu`
      });
      setSubmittedComplaint(created);
      onComplaintCreated(created);
    } catch (err: any) {
      alert(err.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setTitle('');
    setDescription('');
    setPrediction(null);
    setDuplicates([]);
    setSubmittedComplaint(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {submittedComplaint ? 'Complaint Registered Successfully' : 'File Maintenance Grievance'}
            </h2>
            <p className="text-xs text-slate-500">
              NLP engine analyzes text to classify category, urgency, and responsible department.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedComplaint ? (
          /* Success Screen */
          <div className="p-6 space-y-6">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-emerald-900">
                  Complaint Filed • Reference ID: <span className="font-mono">{submittedComplaint.reference_id}</span>
                </h3>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Logged by <span className="font-semibold">{submittedComplaint.student_name}</span> ({submittedComplaint.location_details}) and routed to <span className="font-semibold">{submittedComplaint.department}</span>.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Automated NLP Triage Assessment
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-slate-500">Assigned Category</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{submittedComplaint.category}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {Math.round(submittedComplaint.category_confidence * 100)}% model confidence
                  </div>
                </div>

                <div>
                  <div className="text-slate-500">Urgency Priority</div>
                  <div className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                    <span className={`inline-block w-2 h-2 rounded-full ${
                      submittedComplaint.priority === 'High' ? 'bg-red-500' :
                      submittedComplaint.priority === 'Medium' ? 'bg-amber-500' : 'bg-slate-400'
                    }`} />
                    {submittedComplaint.priority}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {submittedComplaint.safety_alert ? 'Safety Override Active' : `${Math.round(submittedComplaint.priority_confidence * 100)}% calibrated`}
                  </div>
                </div>

                <div>
                  <div className="text-slate-500">Assigned Department</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{submittedComplaint.department}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Work order queued</div>
                </div>
              </div>

              {submittedComplaint.safety_alert && (
                <div className="mt-3 p-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-800 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Immediate Hazard Flag: High-priority dispatch notice issued to hostel wardens.</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={handleReset}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Form Screen */
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Student Identity Section - Solves User Request 2 */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  Student / Resident Details (Stored in Backend Database)
                </span>
                <span className="text-[11px] text-slate-400">Editable for any student</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 flex items-center gap-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={e => setStudentName(e.target.value)}
                    placeholder="e.g., Arun Kumar or your own name"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white font-medium text-slate-800 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400" />
                    Student Email
                  </label>
                  <input
                    type="email"
                    value={studentEmail}
                    onChange={e => setStudentEmail(e.target.value)}
                    placeholder="student@hostel.edu"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1 flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-slate-400" />
                    Hostel Block *
                  </label>
                  <select
                    value={hostelBlock}
                    onChange={e => setHostelBlock(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white font-medium text-slate-800"
                  >
                    <option value="Block B">Block B (Real Dataset - 50 Students)</option>
                    <option value="Block A">Block A (Senior Boys)</option>
                    <option value="Block C">Block C (Girls Wing 1)</option>
                    <option value="Block D">Block D (Girls Wing 2)</option>
                    <option value="PG Tower">PG Tower (Research Scholars)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    Room Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={roomNumber}
                    onChange={e => setRoomNumber(e.target.value)}
                    placeholder="e.g., 609, 201, 503"
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Presets Strip */}
            <div>
              <div className="text-[11px] font-medium text-slate-500 mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-600" />
                Quick test samples (click to autofill real hostel complaints):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_SAMPLES.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setTitle(preset.title);
                      setDescription(preset.desc);
                    }}
                    className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors text-left"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complaint Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., No water coming in common bathroom since early morning"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Description of the Issue *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe what is wrong, when it started, and which area is affected. NLP analyzes this description in real-time."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {/* Real-time Duplicate Alert Warning */}
            {duplicates.length > 0 && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-1.5 text-xs text-amber-900">
                <div className="font-semibold flex items-center gap-1.5 text-amber-800">
                  <CopyCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  Potential Duplicate Issue Detected ({Math.round(duplicates[0].similarityScore * 100)}% TF-IDF Cosine Similarity)
                </div>
                <p className="text-[11px] text-amber-700">
                  A similar complaint was already logged for {hostelBlock}: <span className="font-medium">"{duplicates[0].title}"</span> (<span className="font-mono">{duplicates[0].referenceId}</span> · Status: {duplicates[0].status}). You can still submit if this is an independent issue.
                </p>
              </div>
            )}

            {/* Live NLP Prediction Badge Panel */}
            {prediction && (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    Live ML Classification Preview
                  </span>
                  {isPredicting && (
                    <span className="text-[11px] text-slate-400 animate-pulse">Computing NLP features...</span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-200 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Category</span>
                    <span className="font-medium text-slate-900">{prediction.predictedCategory}</span>
                    <span className="text-[10px] text-slate-500 block font-mono">
                      {Math.round(prediction.categoryConfidence * 100)}% conf
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-400 block">Priority</span>
                    <span className={`font-semibold ${
                      prediction.predictedPriority === 'High' ? 'text-red-600' :
                      prediction.predictedPriority === 'Medium' ? 'text-amber-600' : 'text-slate-700'
                    }`}>
                      {prediction.predictedPriority}
                    </span>
                    <span className="text-[10px] text-slate-500 block font-mono">
                      {prediction.safetyAlert ? 'Safety Rule' : `${Math.round(prediction.priorityConfidence * 100)}% conf`}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-400 block">Department</span>
                    <span className="font-medium text-slate-900 truncate block">
                      {prediction.recommendedDepartment}
                    </span>
                    <span className="text-[10px] text-slate-500 block">Automated Dispatch</span>
                  </div>
                </div>

                {prediction.safetyAlert && (
                  <div className="p-2 bg-red-50 border border-red-200 rounded text-[11px] text-red-800 flex items-start gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">{prediction.safetyLabel}</span>
                      <p className="mt-0.5 text-red-700">{prediction.safetyOverrideReason}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !title || !description || !studentName}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                {isSubmitting ? 'Registering...' : 'Submit Grievance'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

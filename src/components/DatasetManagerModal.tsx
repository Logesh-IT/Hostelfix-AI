import React, { useState } from 'react';
import { api } from '../services/api';
import { X, FileSpreadsheet, Upload, Download, CheckCircle2, AlertTriangle, Database, HelpCircle } from 'lucide-react';

interface DatasetManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatasetManagerModal: React.FC<DatasetManagerModalProps> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'google-forms' | 'upload'>('overview');
  const [csvText, setCsvText] = useState('');
  const [isRetraining, setIsRetraining] = useState(false);
  const [retrainResult, setRetrainResult] = useState<{ success: boolean; message: string; newVersion: string; trainedSamples: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRetrainSubmit = async () => {
    if (!csvText.trim()) return;
    setIsRetraining(true);
    setErrorMessage(null);
    setRetrainResult(null);

    try {
      const res = await api.retrainModels(csvText);
      setRetrainResult(res);
    } catch (err: any) {
      setErrorMessage(err.message || 'Retraining failed');
    } finally {
      setIsRetraining(false);
    }
  };

  const handleSampleCSVLoad = () => {
    const sample = `complaint_id,complaint_text,category,priority,affected_area,date,labelled_by,department,resolution_status
HF-2001,"Main power breaker tripping repeatedly in 3rd floor computer lab",Electricity,High,Block B - 3rd Floor,2026-03-05,warden_verified,Electrical Maintenance,pending
HF-2002,"Bathroom washbasin cold water tap dripping continuously into bucket",Water Supply,Low,Block A - Room 102,2026-03-05,warden_verified,Water Maintenance,resolved
HF-2003,"Wi-Fi router in wing C study lounge has red error light blinking",Wi-Fi / Internet,High,Block C - Study Lounge,2026-03-05,it_lead_verified,IT Support,pending
HF-2004,"Common corridor dustbin overflowing with plastic food wrappers and boxes",Cleaning and Hygiene,Medium,Block D - 2nd Floor,2026-03-05,warden_verified,Housekeeping,resolved
HF-2005,"PVC drainage pipe cracked under mess kitchen washing area",Plumbing,High,Mess Dining Area,2026-03-05,warden_verified,Plumbing Department,in_progress
HF-2006,"Study cot side wooden rail came loose and squeaks loudly",Furniture Maintenance,Low,PG Tower - Room 402,2026-03-05,warden_verified,General Maintenance,pending`;
    setCsvText(sample);
  };

  const downloadCSVTemplate = () => {
    const template = `complaint_id,complaint_text,category,priority,affected_area,date,labelled_by,department,resolution_status
HF-TEMPLATE-1,"[Enter description written by student here]","[Water Supply|Electricity|Wi-Fi / Internet|Cleaning and Hygiene|Plumbing|Furniture Maintenance|Bathroom Maintenance|Other]","[Low|Medium|High]","[Hostel Block & Floor]","YYYY-MM-DD","[Annotator Name]","[Department Name]","pending"`;
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hostelfix_complaint_collection_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Dataset Collection & Model Retraining Hub
              </h2>
              <p className="text-xs text-slate-500">
                Academic protocol for gathering, labeling, and retraining on genuine student grievance datasets.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 px-6 bg-white gap-6 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'overview' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Dataset Infrastructure
          </button>
          <button
            onClick={() => setActiveTab('google-forms')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'google-forms' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Google Forms Survey Protocol
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'upload' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            CSV Retraining Manager
          </button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto text-xs space-y-4">
          
          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="font-bold text-slate-800 text-sm">Synthetic Demonstration vs Real Dataset Policy</div>
                <p className="text-slate-600 leading-relaxed">
                  As required by the M.Tech project guidelines, this application maintains strict separation between demonstration data and real student data:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <span className="font-semibold text-slate-800 block text-xs">Real Hostel Collection</span>
                    <span className="text-[10px] text-blue-600 font-semibold block mt-0.5">50 Genuine Complaints</span>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Collected from Block B students with genuine names (Arun Kumar, Vignesh Raj, etc.), room numbers (609, 201), categories, and departments.
                    </p>
                    <a
                      href="/api/datasets/real-50-csv"
                      download="hostel_complaints_50_boys_blockB_randomrooms.csv"
                      className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100 transition-colors"
                    >
                      <Download className="w-3 h-3" /> Download 50 Real CSV
                    </a>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <span className="font-semibold text-slate-800 block text-xs">Combined Retrained Corpus</span>
                    <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">370 Total Records</span>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Merged dataset combining the 50 real student complaints with the 320 base corpus, retrained on Logistic Regression & Linear SVM.
                    </p>
                    <a
                      href="/api/datasets/combined-370-csv"
                      download="combined_hostel_complaints_370.csv"
                      className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded hover:bg-emerald-100 transition-colors"
                    >
                      <Download className="w-3 h-3" /> Download 370 Merged CSV
                    </a>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <span className="font-semibold text-slate-800 block text-xs">Collection Template</span>
                    <span className="text-[10px] text-indigo-600 font-semibold block mt-0.5">Google Form / CSV Schema</span>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Standardized header schema for distributing Google Forms or collecting additional student grievances across campus wings.
                    </p>
                    <button
                      type="button"
                      onClick={downloadCSVTemplate}
                      className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-1 rounded hover:bg-indigo-100 transition-colors"
                    >
                      <Download className="w-3 h-3" /> Download Template
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Dataset Schema Columns:</h4>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left font-mono">
                    <thead className="bg-slate-50 text-slate-500 text-[11px]">
                      <tr>
                        <th className="py-2 px-3">Column Name</th>
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[11px]">
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">complaint_id</td><td className="py-1.5 px-3 text-slate-400">string</td><td className="py-1.5 px-3 font-sans text-slate-600">Unique identifier (HF-001, HF-1001)</td></tr>
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">student_name</td><td className="py-1.5 px-3 text-slate-400">string</td><td className="py-1.5 px-3 font-sans text-slate-600">Student full name from real dataset</td></tr>
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">room_no</td><td className="py-1.5 px-3 text-slate-400">string</td><td className="py-1.5 px-3 font-sans text-slate-600">Hostel room number (609, 201, etc.)</td></tr>
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">complaint_text</td><td className="py-1.5 px-3 text-slate-400">string</td><td className="py-1.5 px-3 font-sans text-slate-600">Raw natural language description</td></tr>
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">category</td><td className="py-1.5 px-3 text-slate-400">enum (8)</td><td className="py-1.5 px-3 font-sans text-slate-600">Ground truth verified category</td></tr>
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">priority</td><td className="py-1.5 px-3 text-slate-400">enum (3)</td><td className="py-1.5 px-3 font-sans text-slate-600">Low, Medium, or High urgency tier</td></tr>
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">affected_area</td><td className="py-1.5 px-3 text-slate-400">string</td><td className="py-1.5 px-3 font-sans text-slate-600">Hostel block and wing details</td></tr>
                      <tr><td className="py-1.5 px-3 font-semibold text-indigo-600">department</td><td className="py-1.5 px-3 text-slate-400">string</td><td className="py-1.5 px-3 font-sans text-slate-600">Assigned maintenance unit</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Google Forms Protocol */}
          {activeTab === 'google-forms' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg text-blue-900 leading-relaxed">
                <div className="font-bold flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  Field-by-Field Survey Specification for Real Student Data Collection
                </div>
                <p className="mt-1 text-[11px] text-blue-800">
                  Deploy these questions in your university Google Forms account to gather genuine hostel student grievances with full academic ethics compliance:
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3 border border-slate-200 rounded bg-white">
                  <span className="font-bold text-slate-800">Q1. Informed Research Consent (Required)</span>
                  <p className="text-slate-600 mt-1">
                    "Do you consent to your anonymized maintenance grievance description being analyzed by NLP models for automated hostel dispatch research?" [Yes / No]
                  </p>
                </div>

                <div className="p-3 border border-slate-200 rounded bg-white">
                  <span className="font-bold text-slate-800">Q2. Hostel Accommodation Details</span>
                  <p className="text-slate-600 mt-1">
                    Dropdown: Block A (Senior Boys), Block B (Junior Boys), Block C (Girls Wing 1), Block D (Girls Wing 2), PG Tower (Scholars).
                  </p>
                </div>

                <div className="p-3 border border-slate-200 rounded bg-white">
                  <span className="font-bold text-slate-800">Q3. Problem Title (Subject Line)</span>
                  <p className="text-slate-600 mt-1">
                    Short text: e.g. "Ceiling fan regulator broken in room 302"
                  </p>
                </div>

                <div className="p-3 border border-slate-200 rounded bg-white">
                  <span className="font-bold text-slate-800">Q4. Detailed Grievance Narrative (Core NLP Input)</span>
                  <p className="text-slate-600 mt-1">
                    Paragraph: "Describe the issue, how long it has persisted, and if water/power or safety is disrupted."
                  </p>
                </div>

                <div className="p-3 border border-slate-200 rounded bg-white">
                  <span className="font-bold text-slate-800">Q5. Student-Perceived Priority & Safety Check</span>
                  <p className="text-slate-600 mt-1">
                    Multiple choice: Low (Minor cosmetic) / Medium (Routine disruption) / High (Critical utility cut or safety hazard).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: CSV Upload & Retraining */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700">
                    Paste Collected CSV Records (or Load Sample Batch):
                  </label>
                  <button
                    type="button"
                    onClick={handleSampleCSVLoad}
                    className="text-xs text-indigo-600 hover:underline font-semibold"
                  >
                    + Load 6 Verified Sample Rows
                  </button>
                </div>
                <textarea
                  rows={7}
                  value={csvText}
                  onChange={e => setCsvText(e.target.value)}
                  placeholder="complaint_id,complaint_text,category,priority,affected_area,date,labelled_by,department,resolution_status&#10;HF-2001,...&#10;HF-2002,..."
                  className="w-full px-3 py-2 font-mono text-[11px] border border-slate-300 rounded-lg bg-white"
                />
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {retrainResult && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded text-emerald-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Model Pipeline Retrained Successfully
                  </div>
                  <p className="text-[11px] text-emerald-700">
                    {retrainResult.message}
                  </p>
                  <div className="text-[11px] font-mono text-emerald-800 pt-1">
                    Active Version: <span className="font-bold">{retrainResult.newVersion}</span> · Total Training Corpus: <span className="font-bold">{retrainResult.trainedSamples}</span> samples
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleRetrainSubmit}
                  disabled={isRetraining || !csvText.trim()}
                  className="px-4 py-2 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {isRetraining ? 'Validating & Retraining...' : 'Validate & Retrain Models'}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3 border-t border-slate-200 bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { MLPrediction } from '../types';
import heroHostelImage from '../assets/images/hero_hostel_campus_1793879686894.jpg';
import { 
  Building2, Sparkles, ShieldCheck, Wrench, GraduationCap, 
  ArrowRight, CheckCircle2, AlertTriangle, FileSpreadsheet, Activity
} from 'lucide-react';

interface LandingPageProps {
  onEnterPortal: (role: 'student' | 'admin' | 'staff') => void;
  onOpenModelPlayground: () => void;
  onOpenDatasetManager: () => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterPortal,
  onOpenModelPlayground,
  onOpenDatasetManager,
  onOpenAuth
}) => {
  const { user } = useAuth();
  const [testText, setTestText] = useState('There is no water supply in our bathroom since morning.');
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [loadingPrediction, setLoadingPrediction] = useState(false);

  const PRESETS = [
    { label: "Water Outage", text: "There is no water supply in our bathroom since morning." },
    { label: "Electric Spark", text: "Corridor main switchboard is sparking with burning plastic smell and smoke!" },
    { label: "Wi-Fi Issue", text: "Hostel Wi-Fi disconnects every 2 minutes and portal authentication fails." },
    { label: "Pipe Burst", text: "Water pipe burst under washroom sink, water gushing onto floor." }
  ];

  const handleTestPrediction = async (text: string) => {
    setLoadingPrediction(true);
    try {
      const res = await api.predictComplaint(text);
      setPrediction(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPrediction(false);
    }
  };

  return (
    <div className="space-y-12 pb-12">
      
      {/* Hero Section */}
      <section className="relative bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
                HostelFix AI: Intelligent Hostel Complaint Classification & Prioritization
              </h1>

              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                An NLP-powered residential maintenance system that transforms unstructured student complaint descriptions into automated 8-category classifications, calibrated priority tiers, emergency safety alerts, and direct department work orders.
              </p>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onEnterPortal('student')}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
                >
                  <GraduationCap className="w-4 h-4" />
                  Resident Student Portal
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => onEnterPortal('admin')}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Chief Warden Console
                </button>

                <button
                  onClick={() => onEnterPortal('staff')}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Wrench className="w-4 h-4 text-amber-600" />
                  Staff Operations
                </button>
              </div>
            </div>

            {/* Micro proof strip */}
            <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-3 gap-4 text-xs">
              <div>
                <span className="font-mono text-base font-bold text-slate-900">8</span>
                <span className="text-slate-500 block text-[11px]">Grievance Domains</span>
              </div>
              <div>
                <span className="font-mono text-base font-bold text-blue-600">68.8%</span>
                <span className="text-slate-500 block text-[11px]">Test Accuracy (LR)</span>
              </div>
              <div>
                <span className="font-mono text-base font-bold text-emerald-600">&lt;2h</span>
                <span className="text-slate-500 block text-[11px]">Emergency SLA</span>
              </div>
            </div>
          </div>

          {/* Right Image Column with fallback */}
          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 overflow-hidden">
            <img
              src={heroHostelImage}
              alt="University hostel residential campus quadrangle"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent flex items-end p-5">
              <div className="text-white text-xs">
                <span className="font-bold block">University Residential Campus</span>
                <span className="text-slate-200 text-[11px]">Blocks A, B, C, D & PG Towers · 1,200+ Inmates</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Live NLP Sandbox on Landing Page */}
      <section className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Interactive NLP Triage Sandbox
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Experience live text tokenization, sublinear TF-IDF feature extraction, and Logistic Regression classification:
            </p>
          </div>

          <div className="flex flex-wrap gap-1">
            {PRESETS.map((p, i) => (
              <button
                key={i}
                onClick={() => {
                  setTestText(p.text);
                  handleTestPrediction(p.text);
                }}
                className="px-2.5 py-1 text-xs bg-white hover:bg-blue-50 hover:text-blue-700 text-slate-600 border border-slate-200 rounded transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={testText}
            onChange={e => setTestText(e.target.value)}
            placeholder="Type any hostel maintenance grievance (e.g. No water in bathroom, switch sparking, fan dead...)"
            className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          />
          <button
            onClick={() => handleTestPrediction(testText)}
            disabled={loadingPrediction || !testText.trim()}
            className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shadow-xs"
          >
            {loadingPrediction ? 'Analyzing...' : 'Run NLP Classifier'}
          </button>
        </div>

        {prediction && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 text-[11px] block">Predicted Category</span>
              <span className="font-bold text-slate-900 mt-0.5 block">{prediction.predictedCategory}</span>
              <span className="font-mono text-slate-500 text-[10px]">
                {Math.round(prediction.categoryConfidence * 100)}% confidence
              </span>
            </div>

            <div>
              <span className="text-slate-400 text-[11px] block">Triage Priority</span>
              <span className={`font-bold mt-0.5 block ${
                prediction.predictedPriority === 'High' ? 'text-red-600' :
                prediction.predictedPriority === 'Medium' ? 'text-amber-600' : 'text-slate-700'
              }`}>
                {prediction.predictedPriority} Priority
              </span>
              <span className="font-mono text-slate-500 text-[10px]">
                {prediction.safetyAlert ? 'Emergency Rule' : `${Math.round(prediction.priorityConfidence * 100)}% confidence`}
              </span>
            </div>

            <div>
              <span className="text-slate-400 text-[11px] block">Dispatched Department</span>
              <span className="font-bold text-slate-900 mt-0.5 block truncate">
                {prediction.recommendedDepartment}
              </span>
              <span className="text-slate-500 text-[10px]">Work Order Queued</span>
            </div>

            <div>
              <span className="text-slate-400 text-[11px] block">Emergency Safety Check</span>
              <span className={`font-bold mt-0.5 block ${
                prediction.safetyAlert ? 'text-red-600' : 'text-emerald-600'
              }`}>
                {prediction.safetyAlert ? 'SAFETY HAZARD DETECTED' : 'Nominal Routine'}
              </span>
              <span className="text-slate-500 text-[10px]">
                {prediction.safetyHazardType || 'No risk keywords found'}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* How It Works: 4-Step Technical Pipeline */}
      <section className="space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Machine Learning Grievance Workflow
          </h2>
          <p className="text-xs text-slate-500">
            Automated pipeline from natural language input to verified technician resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center font-mono">
              01
            </div>
            <h3 className="font-bold text-slate-900">Student Intake & NLP Cleaning</h3>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Grievance text is normalized, lowercased, and filtered using a custom stopword lexicon that strictly preserves critical negation signals (<em>"no water"</em>, <em>"cannot flush"</em>).
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center font-mono">
              02
            </div>
            <h3 className="font-bold text-slate-900">TF-IDF & Safety Rule Screening</h3>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Text is converted into numerical vectors with $(1, 2)$ n-grams. Simultaneously, regex engines screen for life-safety threats (fire, sparking, pipe bursts, structural cracking).
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 font-bold flex items-center justify-center font-mono">
              03
            </div>
            <h3 className="font-bold text-slate-900">Supervised Classification</h3>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Trained Logistic Regression models predict the exact category across 8 classes and assign priority tiers (&lt;2h, &lt;24h, &lt;72h) with calibrated probabilities.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center font-mono">
              04
            </div>
            <h3 className="font-bold text-slate-900">Department Dispatch & Duplicate Check</h3>
            <p className="text-slate-600 leading-relaxed text-[11px]">
              Cosine similarity identifies repeated complaints in the same block. Tickets route to Electrical, Plumbing, Water, Housekeeping, or IT technicians.
            </p>
          </div>
        </div>
      </section>

      {/* Model Benchmark Card */}
      <section className="bg-slate-50 border border-slate-200 rounded-xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Academic Research Deliverables & Model Benchmarks
          </h3>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Compare 5-fold cross-validation performance between Multinomial Naive Bayes, Logistic Regression, and Linear SVM, inspect the confusion matrix, or retrain models with custom CSV datasets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenModelPlayground}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors shadow-xs"
          >
            Inspect ML Benchmark
          </button>
          <button
            onClick={onOpenDatasetManager}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
          >
            Dataset & Survey Protocol
          </button>
        </div>
      </section>

    </div>
  );
};

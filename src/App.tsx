import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { StudentDashboard } from './pages/StudentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { StaffDashboard } from './pages/StaffDashboard';
import { LandingPage } from './pages/LandingPage';
import { AuthModal } from './components/AuthModal';
import { SubmitComplaintModal } from './components/SubmitComplaintModal';
import { ComplaintDetailModal } from './components/ComplaintDetailModal';
import { ModelPlaygroundModal } from './components/ModelPlaygroundModal';
import { DatasetManagerModal } from './components/DatasetManagerModal';
import { ComplaintRecord } from './types';
import { ShieldCheck, GraduationCap, Wrench, Sparkles, Database, LogIn } from 'lucide-react';

function MainApp() {
  const { user, switchRole } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintRecord | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isPlaygroundOpen, setIsPlaygroundOpen] = useState(false);
  const [isDatasetOpen, setIsDatasetOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleComplaintUpdated = (updated: ComplaintRecord) => {
    setSelectedComplaint(updated);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleComplaintCreated = (newComplaint: ComplaintRecord) => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleEnterPortal = (role: 'student' | 'admin' | 'staff') => {
    switchRole(role);
    if (role === 'student') setActiveTab('my-complaints');
    else if (role === 'admin') setActiveTab('admin-ledger');
    else setActiveTab('staff-queue');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewComplaint={() => setIsSubmitModalOpen(true)}
        onOpenModelPlayground={() => setIsPlaygroundOpen(true)}
        onOpenDatasetManager={() => setIsDatasetOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Role Navigation Bar for Evaluation */}
      <div className="bg-slate-900 text-white text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Current Role Mode:</span>
            <span className="font-semibold text-blue-400 uppercase tracking-wide">
              {user?.role} {user?.department ? `· ${user.department}` : ''}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 hidden sm:inline">Switch Persona:</span>
            <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded">
              <button
                onClick={() => { switchRole('student'); setActiveTab('my-complaints'); }}
                className={`px-2 py-0.5 rounded transition-colors ${
                  user?.role === 'student' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                Student
              </button>
              <button
                onClick={() => { switchRole('admin'); setActiveTab('admin-ledger'); }}
                className={`px-2 py-0.5 rounded transition-colors ${
                  user?.role === 'admin' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                Administrator
              </button>
              <button
                onClick={() => { switchRole('staff', 'Electrical Maintenance'); setActiveTab('staff-queue'); }}
                className={`px-2 py-0.5 rounded transition-colors ${
                  user?.role === 'staff' ? 'bg-amber-600 text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                Maintenance Staff
              </button>
            </div>

            <div className="border-l border-slate-700 pl-2 flex items-center gap-1.5">
              <button
                onClick={() => setIsPlaygroundOpen(true)}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 flex items-center gap-1"
                title="Inspect Model Performance & Comparison"
              >
                <Sparkles className="w-3 h-3" />
                ML Console
              </button>
              <button
                onClick={() => setIsDatasetOpen(true)}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-indigo-300 flex items-center gap-1"
                title="Manage Dataset & Retrain"
              >
                <Database className="w-3 h-3" />
                Dataset Hub
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Viewport Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'landing' ? (
          <LandingPage
            onEnterPortal={handleEnterPortal}
            onOpenModelPlayground={() => setIsPlaygroundOpen(true)}
            onOpenDatasetManager={() => setIsDatasetOpen(true)}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        ) : (
          <>
            {user?.role === 'student' && (
              <StudentDashboard
                onOpenNewComplaint={() => setIsSubmitModalOpen(true)}
                onSelectComplaint={setSelectedComplaint}
                refreshTrigger={refreshTrigger}
              />
            )}

            {user?.role === 'admin' && (
              <AdminDashboard
                activeTab={activeTab === 'admin-analytics' ? 'admin-analytics' : 'admin-ledger'}
                setActiveTab={setActiveTab}
                onSelectComplaint={setSelectedComplaint}
                onOpenModelPlayground={() => setIsPlaygroundOpen(true)}
                onOpenDatasetManager={() => setIsDatasetOpen(true)}
                refreshTrigger={refreshTrigger}
              />
            )}

            {user?.role === 'staff' && (
              <StaffDashboard
                onSelectComplaint={setSelectedComplaint}
                refreshTrigger={refreshTrigger}
              />
            )}
          </>
        )}
      </main>

      {/* Modals */}
      <SubmitComplaintModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onComplaintCreated={handleComplaintCreated}
      />

      <ComplaintDetailModal
        complaint={selectedComplaint}
        isOpen={Boolean(selectedComplaint)}
        onClose={() => setSelectedComplaint(null)}
        onUpdated={handleComplaintUpdated}
      />

      <ModelPlaygroundModal
        isOpen={isPlaygroundOpen}
        onClose={() => setIsPlaygroundOpen(false)}
      />

      <DatasetManagerModal
        isOpen={isDatasetOpen}
        onClose={() => setIsDatasetOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Simple, quiet footer adhering to anti-slop guidelines */}
      <footer className="bg-white border-t border-slate-200 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div>
            HostelFix AI · An NLP-Based Intelligent Hostel Maintenance Complaint Classification System
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

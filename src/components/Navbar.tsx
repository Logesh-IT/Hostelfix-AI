import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Building2, UserCircle2, LogOut, ShieldCheck, Wrench, GraduationCap } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenNewComplaint?: () => void;
  onOpenModelPlayground?: () => void;
  onOpenDatasetManager?: () => void;
  onOpenAuth?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenNewComplaint,
  onOpenModelPlayground,
  onOpenDatasetManager,
  onOpenAuth
}) => {
  const { user, logout, switchRole } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                HostelFix AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-normal text-slate-400">
                NLP Grievance Engine
              </span>
            </div>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              onClick={() => setActiveTab('landing')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                activeTab === 'landing' ? 'text-blue-600 font-semibold border-b-2 border-blue-600 py-4 -mb-[1px]' : ''
              }`}
            >
              Overview
            </button>

            {user?.role === 'student' && (
              <>
                <button
                  onClick={() => setActiveTab('my-complaints')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                    activeTab === 'my-complaints' ? 'text-blue-600 font-semibold border-b-2 border-blue-600 py-4 -mb-[1px]' : ''
                  }`}
                >
                  My Complaints
                </button>
                <button
                  onClick={() => {
                    setActiveTab('my-complaints');
                    if (onOpenNewComplaint) onOpenNewComplaint();
                  }}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                    activeTab === 'submit' ? 'text-blue-600 font-semibold border-b-2 border-blue-600 py-4 -mb-[1px]' : ''
                  }`}
                >
                  File Complaint
                </button>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <button
                  onClick={() => setActiveTab('admin-ledger')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                    activeTab === 'admin-ledger' ? 'text-blue-600 font-semibold border-b-2 border-blue-600 py-4 -mb-[1px]' : ''
                  }`}
                >
                  Complaints Ledger
                </button>
                <button
                  onClick={() => setActiveTab('admin-analytics')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                    activeTab === 'admin-analytics' ? 'text-blue-600 font-semibold border-b-2 border-blue-600 py-4 -mb-[1px]' : ''
                  }`}
                >
                  Analytics & Reports
                </button>
              </>
            )}

            {user?.role === 'staff' && (
              <button
                onClick={() => setActiveTab('staff-queue')}
                className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                  activeTab === 'staff-queue' ? 'text-blue-600 font-semibold border-b-2 border-blue-600 py-4 -mb-[1px]' : ''
                }`}
              >
                Department Work Queue
              </button>
            )}

            {/* Academic ML & Research tools accessible in navigation */}
            <button
              onClick={onOpenModelPlayground}
              className="hover:text-slate-900 transition-colors whitespace-nowrap text-slate-600"
            >
              ML Models & Metrics
            </button>
            <button
              onClick={onOpenDatasetManager}
              className="hover:text-slate-900 transition-colors whitespace-nowrap text-slate-600"
            >
              Dataset & Retrain
            </button>
          </nav>

          {/* Zone 3: Primary Action & Profile Info */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Quick Role Switcher Pill for evaluation */}
            <div className="hidden lg:flex items-center p-1 bg-slate-100 rounded-lg text-xs font-medium text-slate-600">
              <button
                onClick={() => { switchRole('student'); setActiveTab('my-complaints'); }}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                  user?.role === 'student' ? 'bg-white text-slate-900 shadow-sm font-semibold' : 'hover:text-slate-900'
                }`}
                title="Switch to Student view"
              >
                <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                Student
              </button>
              <button
                onClick={() => { switchRole('admin'); setActiveTab('admin-ledger'); }}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                  user?.role === 'admin' ? 'bg-white text-slate-900 shadow-sm font-semibold' : 'hover:text-slate-900'
                }`}
                title="Switch to Administrator view"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                Admin
              </button>
              <button
                onClick={() => { switchRole('staff', 'Electrical Maintenance'); setActiveTab('staff-queue'); }}
                className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                  user?.role === 'staff' ? 'bg-white text-slate-900 shadow-sm font-semibold' : 'hover:text-slate-900'
                }`}
                title="Switch to Maintenance Staff view"
              >
                <Wrench className="w-3.5 h-3.5 text-amber-600" />
                Staff
              </button>
            </div>

            {user?.role === 'student' && onOpenNewComplaint && (
              <button
                onClick={onOpenNewComplaint}
                className="hidden sm:inline-flex items-center px-3.5 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shadow-sm"
              >
                + New Complaint
              </button>
            )}

            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              {user ? (
                <>
                  <button
                    onClick={onOpenAuth}
                    className="text-right hidden sm:block text-left hover:opacity-80 transition-opacity"
                    title="Click to switch profile or edit name"
                  >
                    <div className="text-xs font-semibold text-slate-800 leading-tight">
                      {user.full_name}
                    </div>
                    <div className="text-[11px] text-slate-400 capitalize">
                      {user.role} {user.department ? `(${user.department.split(' ')[0]})` : user.room_number ? `(Rm ${user.room_number})` : ''}
                    </div>
                  </button>
                  <button
                    onClick={logout}
                    title="Sign out"
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-2xs"
                >
                  Sign In / Register
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

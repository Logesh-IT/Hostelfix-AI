import React, { useState } from 'react';
import { useAuth, STUDENT_PRESETS, STAFF_PRESETS, ADMIN_USER } from '../context/AuthContext';
import { X, GraduationCap, ShieldCheck, Wrench, ArrowRight, UserPlus, LogIn, Sparkles } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'register';
  defaultRole?: 'student' | 'admin' | 'staff';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultMode = 'login',
  defaultRole = 'student'
}) => {
  const { login, register, switchRole } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [role, setRole] = useState<'student' | 'admin' | 'staff'>(defaultRole);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('pass');
  const [fullName, setFullName] = useState('');
  const [hostelBlock, setHostelBlock] = useState('Block B');
  const [roomNumber, setRoomNumber] = useState('609');
  const [department, setDepartment] = useState('Electrical Maintenance');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleQuickStudentLogin = (studentKey: string) => {
    switchRole('student', undefined, studentKey);
    onClose();
  };

  const handleQuickStaffLogin = (dept: string) => {
    switchRole('staff', dept);
    onClose();
  };

  const handleQuickAdminLogin = () => {
    switchRole('admin');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        const autoEmail = email || `${fullName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@hostel.edu`;
        await register({
          email: autoEmail,
          full_name: fullName,
          role,
          hostel_block: role === 'student' ? hostelBlock : undefined,
          room_number: role === 'student' ? roomNumber : undefined,
          department: role === 'staff' ? department : undefined
        });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              {mode === 'login' ? 'HostelFix AI Authentication' : 'Student & Staff Self-Registration'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a genuine student account or enter your own custom name to file complaints.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-md">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
          
          {/* Quick Real Students Access (from uploaded dataset) */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-blue-900 text-xs flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-blue-700" />
                Select Real Dataset Students (Block B):
              </span>
              <span className="text-[10px] text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded font-mono">50 Students Pool</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.entries(STUDENT_PRESETS).map(([key, st]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleQuickStudentLogin(key)}
                  className="p-2 bg-white rounded-lg border border-blue-200 text-left hover:border-blue-500 hover:shadow-xs transition-all"
                >
                  <div className="font-bold text-slate-800 truncate">{st.full_name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {st.hostel_block} · Room {st.room_number}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Staff & Admin Access */}
          <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg space-y-2">
            <div className="font-semibold text-amber-900 text-xs flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-amber-700" />
              Maintenance Staff & Administration Profiles:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={handleQuickAdminLogin}
                className="p-2 bg-white rounded border border-amber-200 text-left hover:border-amber-500 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 mb-0.5" />
                <div className="font-bold text-slate-800 text-[11px]">Chief Warden</div>
                <div className="text-[9px] text-slate-400">Dr. Narayan</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickStaffLogin('Electrical Maintenance')}
                className="p-2 bg-white rounded border border-amber-200 text-left hover:border-amber-500 transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 text-amber-600 mb-0.5" />
                <div className="font-bold text-slate-800 text-[11px]">Electrician</div>
                <div className="text-[9px] text-slate-400">V. Murugan</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickStaffLogin('Plumbing Department')}
                className="p-2 bg-white rounded border border-amber-200 text-left hover:border-amber-500 transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 text-cyan-600 mb-0.5" />
                <div className="font-bold text-slate-800 text-[11px]">Plumbing</div>
                <div className="text-[9px] text-slate-400">K. Ramesh</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickStaffLogin('Water Maintenance')}
                className="p-2 bg-white rounded border border-amber-200 text-left hover:border-amber-500 transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 text-blue-600 mb-0.5" />
                <div className="font-bold text-slate-800 text-[11px]">Water Dept</div>
                <div className="text-[9px] text-slate-400">S. Selvam</div>
              </button>
            </div>
          </div>

          <div className="relative my-2 text-center">
            <span className="bg-white px-2 text-slate-400 font-medium relative z-10">or enter your own custom name & details</span>
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div className="p-2.5 bg-red-50 border border-red-200 rounded text-red-700">
                {error}
              </div>
            )}

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Account Role</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['student', 'admin', 'staff'] as const).map(r => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-1.5 rounded border text-center capitalize transition-colors ${
                          role === r ? 'bg-blue-50 border-blue-600 text-blue-700 font-bold' : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g., M. Tech Student or Your Name"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white text-slate-900 font-medium focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {role === 'student' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Hostel Block</label>
                      <select
                        value={hostelBlock}
                        onChange={e => setHostelBlock(e.target.value)}
                        className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Block B">Block B (Boys)</option>
                        <option value="Block A">Block A (Boys)</option>
                        <option value="Block C">Block C (Girls)</option>
                        <option value="Block D">Block D (Girls)</option>
                        <option value="PG Tower">PG Tower</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">Room Number</label>
                      <input
                        type="text"
                        value={roomNumber}
                        onChange={e => setRoomNumber(e.target.value)}
                        placeholder="e.g. 412"
                        className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white font-mono"
                      />
                    </div>
                  </div>
                )}

                {role === 'staff' && (
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Assigned Department</label>
                    <select
                      value={department}
                      onChange={e => setDepartment(e.target.value)}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                    >
                      <option value="Electrical Maintenance">Electrical Maintenance</option>
                      <option value="Plumbing Department">Plumbing Department</option>
                      <option value="Water Maintenance">Water Maintenance</option>
                      <option value="IT Support">IT Support</option>
                      <option value="Housekeeping">Housekeeping</option>
                      <option value="General Maintenance">General Maintenance</option>
                    </select>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                required={mode === 'login'}
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={mode === 'login' ? "e.g., arun.kumar@hostel.edu" : "Optional (auto-generated if empty)"}
                className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white text-slate-800"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
              />
              {mode === 'login' && (
                <div className="text-[10px] text-slate-400 mt-1">
                  Default password for seed accounts is <code className="font-mono font-bold">pass</code>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs flex items-center justify-center gap-1.5 mt-2"
            >
              {isLoading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Register & Enter Portal'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Toggle login vs register */}
          <div className="pt-2 text-center text-slate-500">
            {mode === 'login' ? (
              <span>
                Want to enter with your own name?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-blue-600 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Enter your details
                </button>
              </span>
            ) : (
              <span>
                Already have an account or preset?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-blue-600 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <LogIn className="w-3.5 h-3.5" /> Sign in here
                </button>
              </span>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

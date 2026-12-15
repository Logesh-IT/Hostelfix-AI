import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password?: string) => Promise<void>;
  register: (data: Partial<User>) => Promise<User>;
  logout: () => void;
  switchRole: (role: 'student' | 'admin' | 'staff', dept?: string, studentKey?: string) => void;
  setUser: (user: User | null) => void;
}

export const STUDENT_PRESETS: Record<string, User> = {
  arun: {
    id: 'usr-student-arun',
    email: 'arun.kumar@hostel.edu',
    full_name: 'Arun Kumar',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '609'
  },
  vignesh: {
    id: 'usr-student-vignesh',
    email: 'vignesh.raj@hostel.edu',
    full_name: 'Vignesh Raj',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '201'
  },
  rahul: {
    id: 'usr-student-rahul',
    email: 'rahul.sharma@hostel.edu',
    full_name: 'Rahul Sharma',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '503'
  },
  karthik: {
    id: 'usr-student-karthik',
    email: 'karthik.s@hostel.edu',
    full_name: 'Karthik S',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '102'
  },
  pradeep: {
    id: 'usr-student-pradeep',
    email: 'pradeep.kumar@hostel.edu',
    full_name: 'Pradeep Kumar',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '803'
  },
  ashwin: {
    id: 'usr-student-ashwin',
    email: 'ashwin.r@hostel.edu',
    full_name: 'Ashwin R',
    role: 'student',
    hostel_block: 'Block B',
    room_number: '206'
  }
};

export const STAFF_PRESETS: Record<string, User> = {
  staff_electric: {
    id: 'usr-staff-elec',
    email: 'staff.electric@hostel.edu',
    full_name: 'V. Murugan (Chief Electrician)',
    role: 'staff',
    department: 'Electrical Maintenance'
  },
  staff_plumb: {
    id: 'usr-staff-plumb',
    email: 'staff.plumbing@hostel.edu',
    full_name: 'K. Ramesh (Senior Plumber)',
    role: 'staff',
    department: 'Plumbing Department'
  },
  staff_water: {
    id: 'usr-staff-water',
    email: 'staff.water@hostel.edu',
    full_name: 'S. Selvam (Water Systems Supervisor)',
    role: 'staff',
    department: 'Water Maintenance'
  },
  staff_it: {
    id: 'usr-staff-it',
    email: 'staff.it@hostel.edu',
    full_name: 'Deepak Verma (Network Engineer)',
    role: 'staff',
    department: 'IT Support'
  },
  staff_house: {
    id: 'usr-staff-house',
    email: 'staff.housekeeping@hostel.edu',
    full_name: 'Anand Kumar (Sanitation Lead)',
    role: 'staff',
    department: 'Housekeeping'
  },
  staff_general: {
    id: 'usr-staff-gen',
    email: 'staff.general@hostel.edu',
    full_name: 'M. Govind (General Maintenance)',
    role: 'staff',
    department: 'General Maintenance'
  }
};

export const ADMIN_USER: User = {
  id: 'usr-admin-1',
  email: 'admin@hostel.edu',
  full_name: 'Dr. S. K. Narayan (Chief Warden)',
  role: 'admin',
  hostel_block: 'Administrative Wing',
  room_number: 'Office 1'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('hostelfix_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    // Default to real student Arun Kumar on first visit
    return STUDENT_PRESETS.arun;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('hostelfix_token') || 'token-demo-active';
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('hostelfix_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('hostelfix_user');
    }
  }, [user]);

  const login = async (email: string, password = 'pass') => {
    try {
      const res = await api.login(email, password);
      setUser(res.user);
      setToken(res.access_token);
      localStorage.setItem('hostelfix_token', res.access_token);
    } catch (e) {
      // Check in presets
      const allPresets = [...Object.values(STUDENT_PRESETS), ...Object.values(STAFF_PRESETS), ADMIN_USER];
      const found = allPresets.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (found) {
        setUser(found);
        setToken(`token-${found.id}`);
        localStorage.setItem('hostelfix_token', `token-${found.id}`);
      } else {
        throw e;
      }
    }
  };

  const register = async (data: Partial<User>): Promise<User> => {
    const res = await api.register(data);
    setUser(res.user);
    setToken(res.access_token);
    localStorage.setItem('hostelfix_token', res.access_token);
    return res.user;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('hostelfix_user');
    localStorage.removeItem('hostelfix_token');
  };

  const switchRole = (role: 'student' | 'admin' | 'staff', dept = 'Electrical Maintenance', studentKey = 'arun') => {
    if (role === 'student') {
      const selected = STUDENT_PRESETS[studentKey] || STUDENT_PRESETS.arun;
      setUser(selected);
      setToken(`token-${selected.id}`);
    } else if (role === 'admin') {
      setUser(ADMIN_USER);
      setToken(`token-${ADMIN_USER.id}`);
    } else if (role === 'staff') {
      if (dept === 'Plumbing Department' || dept === 'Plumbing') setUser(STAFF_PRESETS.staff_plumb);
      else if (dept === 'Water Maintenance' || dept === 'Water Supply') setUser(STAFF_PRESETS.staff_water);
      else if (dept === 'IT Support' || dept === 'Wi-Fi / Internet') setUser(STAFF_PRESETS.staff_it);
      else if (dept === 'Housekeeping' || dept === 'Cleaning and Hygiene') setUser(STAFF_PRESETS.staff_house);
      else if (dept === 'General Maintenance' || dept === 'Furniture Maintenance') setUser(STAFF_PRESETS.staff_general);
      else setUser(STAFF_PRESETS.staff_electric);
      setToken('token-staff');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, switchRole, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

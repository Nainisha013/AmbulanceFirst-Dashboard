import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { hasSupabaseConfig, supabase } from '../../lib/supabase/client';
import { DEFAULT_STAFF_PERMISSIONS, SUPERVISOR_STAFF_PERMISSIONS, StaffStatus, StaffUser } from '../../features/customer-care/domain/types';

interface DemoCredential {
  username: string;
  password: string;
  user: StaffUser;
}

const DEFAULT_DEMO_USERS: StaffUser[] = [
  {
    id: 'demo-ops-agent',
    username: 'ops.agent',
    email: 'ops.agent@ambulancefirst.local',
    name: 'Priya Sharma',
    role: 'OPERATOR',
    permissions: DEFAULT_STAFF_PERMISSIONS,
    avatarInitials: 'PS',
    employeeId: 'AF-1001',
    status: 'ONLINE',
    shiftToday: 'Morning shift',
  },
  {
    id: 'demo-lahari',
    username: 'lahari',
    email: 'lahari@ambulancefirst.local',
    name: 'Lahari',
    role: 'OPERATOR',
    permissions: DEFAULT_STAFF_PERMISSIONS,
    avatarInitials: 'LA',
    employeeId: 'AF-1005',
    status: 'ONLINE',
    shiftToday: 'Morning shift',
  },
  {
    id: 'demo-supervisor',
    username: 'supervisor',
    email: 'supervisor@ambulancefirst.local',
    name: 'Imran Khan',
    role: 'SUPERVISOR',
    permissions: SUPERVISOR_STAFF_PERMISSIONS,
    avatarInitials: 'IK',
    employeeId: 'AF-1002',
    status: 'ONLINE',
    shiftToday: 'Operations review',
  },
  {
    id: 'demo-admin',
    username: 'admin',
    email: 'admin@ambulancefirst.local',
    name: 'Ambulance First Admin',
    role: 'ADMIN',
    permissions: DEFAULT_STAFF_PERMISSIONS,
    avatarInitials: 'AF',
    employeeId: 'AF-1003',
    status: 'ONLINE',
    shiftToday: 'Administrative review',
  },
];

type AuthenticatedSupabaseUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
};

const resolveStaffRole = (role: unknown): StaffUser['role'] => {
  switch (typeof role === 'string' ? role.toUpperCase() : '') {
    case 'ADMIN':
    case 'ADMINISTRATOR':
      return 'ADMIN';
    case 'SUPERVISOR':
      return 'SUPERVISOR';
    case 'OPERATOR':
      return 'OPERATOR';
    default:
      return 'UNASSIGNED';
  }
};

const mapSupabaseUser = (sessionUser: AuthenticatedSupabaseUser): StaffUser => {
  const email = sessionUser.email || 'operator@ambulancefirst.local';
  const role = resolveStaffRole(sessionUser.app_metadata?.staff_role ?? sessionUser.app_metadata?.role);
  const metadataName = sessionUser.user_metadata?.full_name;

  return {
    id: sessionUser.id,
    name: typeof metadataName === 'string' ? metadataName : email.split('@')[0] || 'Operator',
    username: email,
    email,
    role,
    permissions: role === 'SUPERVISOR'
      ? SUPERVISOR_STAFF_PERMISSIONS
      : role === 'UNASSIGNED'
        ? []
        : DEFAULT_STAFF_PERMISSIONS,
    avatarInitials: email.slice(0, 2).toUpperCase(),
    employeeId: sessionUser.id.slice(0, 8).toUpperCase(),
    status: 'ONLINE',
  };
};

const readDemoCredentials = (): DemoCredential[] => DEFAULT_DEMO_USERS.map((user) => ({
  username: user.username || user.email.split('@')[0],
  password: 'demo123',
  user,
}));

interface AuthContextType {
  user: StaffUser | null;
  hasAccounts: boolean;
  status: StaffStatus;
  isAuthenticated: boolean;
  signIn: (username: string, password: string) => Promise<StaffUser>;
  signOut: () => Promise<void>;
  setStatus: (status: StaffStatus) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  hasAccounts: false,
  status: 'ONLINE',
  isAuthenticated: false,
  signIn: async () => {
    throw new Error('Authentication provider is unavailable.');
  },
  signOut: async () => undefined,
  setStatus: async () => undefined,
});

const isDemoMode = !hasSupabaseConfig && import.meta.env.DEV;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [status, setStatusState] = useState<StaffStatus>(user?.status || 'ONLINE');

  useEffect(() => {
    if (!supabase || !hasSupabaseConfig) return;

    void supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user;
      if (!sessionUser) return;
      const nextUser = mapSupabaseUser(sessionUser);
      setUser(nextUser);
      setStatusState('ONLINE');
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null);
        setStatusState('ONLINE');
        return;
      }

      const nextUser = mapSupabaseUser(session.user);
      setUser(nextUser);
      setStatusState('ONLINE');
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (username: string, password: string): Promise<StaffUser> => {
    if (supabase && hasSupabaseConfig) {
      const normalizedEmail = username.includes('@') ? username : `${username}@ambulancefirst.local`;
      const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) {
        throw new Error(error.message || 'Unable to sign in with Supabase Auth.');
      }
      if (!data.user) {
        throw new Error('Authentication succeeded without an account profile.');
      }

      const nextUser = mapSupabaseUser(data.user);
      setUser(nextUser);
      setStatusState('ONLINE');
      return nextUser;
    }

    if (!isDemoMode) {
      throw new Error('Production authentication is handled by Supabase Auth and the backend profile service.');
    }

    const normalizedUsername = username.trim().toLowerCase();
    const credentials = readDemoCredentials();
    const match = credentials.find((candidate) => {
      const usernameMatches = candidate.username === normalizedUsername;
      const emailMatches = candidate.user.email === `${normalizedUsername}@ambulancefirst.local`;
      return usernameMatches || emailMatches;
    });

    if (!match) {
      const availableAccounts = credentials.map((candidate) => candidate.username).join(', ');
      throw new Error(`Use one of the demo accounts: ${availableAccounts}`);
    }

    if (match.password !== password) {
      throw new Error('Incorrect password. For built-in demo accounts, use "demo123".');
    }

    const nextUser: StaffUser = { ...match.user, status: 'ONLINE' };
    setUser(nextUser);
    setStatusState('ONLINE');
    return nextUser;
  };

  const signOut = async () => {
    if (supabase && hasSupabaseConfig) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }

    setUser(null);
    setStatusState('ONLINE');
  };

  const setStatus = async (newStatus: StaffStatus) => {
    if (!user) return;
    const nextUser = { ...user, status: newStatus };
    setUser(nextUser);
    setStatusState(newStatus);
  };

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      hasAccounts: readDemoCredentials().length > 0,
      status,
      isAuthenticated: Boolean(user),
      signIn,
      signOut,
      setStatus,
    }),
    [user, status]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

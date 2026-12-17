import React, { createContext, useContext, useState, useEffect } from 'react';
import { PrototypeConfig, ViewState, CrewScenario, AppNotification } from '../types';
import {
  SessionActor,
  clearSession,
  establishSession,
  establishSessionForRole,
  getActor,
  getSession,
} from './session';
import { Capability, can as hasCapability, capabilitiesForRole } from './permissions';
import { useAuth } from '../../app/auth/AuthContext';
import { AuthenticatedAccount } from './authService';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface PrototypeContextType {
  config: PrototypeConfig;
  setViewState: (viewState: ViewState) => void;
  setRole: (role: 'admin' | 'non-admin') => void;
  setCrewScenario: (scenario: CrewScenario) => void;
  setSignedInAdmin: (admin: 'Admin A' | 'Admin B') => void;
  setPortalPreviewType: (type: 'Driver' | 'Ambulance' | 'Doctor' | 'Nurse') => void;
  setPortalLinkState: (state: PrototypeConfig['portalLinkState']) => void;
  toggleFeature: (key: keyof PrototypeConfig['features']) => void;
  lastUpdatedText: string;
  refreshData: () => void;
  toasts: Toast[];
  showToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  isAuthenticated: boolean;
  /** Gap A1: the signed-in account and the capabilities it holds. */
  actor: SessionActor | null;
  can: (capability: Capability) => boolean;
  login: (account?: AuthenticatedAccount) => void;
  logout: () => void;
}

const DEFAULT_CONFIG: PrototypeConfig = {
  viewState: 'normal',
  role: 'admin',
  crewScenario: 'normal',
  signedInAdmin: 'Admin A',
  portalPreviewType: 'Driver',
  portalLinkState: 'valid',
  features: {
    globalSearch: true,
    // Gap A6: finance and provider settlements stay unavailable until the money flow
    // (collection, custody, payout, refund, tax, invoice) is decided. O-02.
    financeSources: false,
    pricingDrafts: true,
    auditSource: true,
    exceptionsSource: true,
    notificationsSource: true,
    systemHealthEndpoint: false,
    medicineAuditSource: true,
    verificationWorkflow: true,
  },
};

const PrototypeContext = createContext<PrototypeContextType | undefined>(undefined);

export const PrototypeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // The outer Staff Access login is the single entry point for Operations and Admin.
  // Map an authenticated staff ADMIN into the Admin module's capability model.
  const staffAuth = useAuth();
  const [config, setConfig] = useState<PrototypeConfig>(DEFAULT_CONFIG);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [lastUpdatedText, setLastUpdatedText] = useState('Updated just now');
  const [toasts, setToasts] = useState<Toast[]>([]);
  // A protected route requires a real session; there is no default signed-in state.
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => Boolean(getSession()) || staffAuth.user?.role === 'ADMIN'
  );
  const [actor, setActor] = useState<SessionActor | null>(() => {
    const existing = getSession();
    if (existing) return existing;
    if (staffAuth.user?.role !== 'ADMIN') return null;
    return establishSession({
      id: staffAuth.user.id,
      name: staffAuth.user.name,
      role: 'Administrator',
      email: staffAuth.user.email,
      capabilities: capabilitiesForRole('Administrator'),
    });
  });

  useEffect(() => {
    if (staffAuth.user?.role === 'ADMIN') {
      const next = establishSession({
        id: staffAuth.user.id,
        name: staffAuth.user.name,
        role: 'Administrator',
        email: staffAuth.user.email,
        capabilities: capabilitiesForRole('Administrator'),
      });
      setActor(next);
      setIsAuthenticated(true);
    } else if (staffAuth.user && staffAuth.user.role !== 'ADMIN') {
      clearSession();
      setActor(null);
      setIsAuthenticated(false);
    }
  }, [staffAuth.user]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState<number>(3);

  useEffect(() => {
    const updateText = () => {
      const diffMinutes = Math.floor((new Date().getTime() - lastRefresh.getTime()) / 60000);
      if (config.viewState === 'stale') {
        setLastUpdatedText('Updated 14 min ago');
      } else if (diffMinutes === 0) {
        setLastUpdatedText('Updated just now');
      } else {
        setLastUpdatedText(`Updated ${diffMinutes} min ago`);
      }
    };
    updateText();
    const interval = setInterval(updateText, 30000);
    return () => clearInterval(interval);
  }, [lastRefresh, config.viewState]);

  const setViewState = (viewState: ViewState) => {
    setConfig((prev) => ({ ...prev, viewState }));
    if (viewState === 'stale') {
      setLastUpdatedText('Updated 14 min ago');
    }
  };

  // The dev-only simulator now switches between real seeded accounts instead of
  // granting a privilege flag: authorization always comes from the account.
  const setRole = (role: 'admin' | 'non-admin') => {
    setConfig((prev) => ({ ...prev, role }));
    const next = establishSessionForRole(role === 'admin' ? 'Administrator' : 'Registrar');
    setActor(next);
    setIsAuthenticated(true);
  };

  const setCrewScenario = (crewScenario: CrewScenario) => {
    setConfig((prev) => ({ ...prev, crewScenario }));
  };

  const setSignedInAdmin = (signedInAdmin: 'Admin A' | 'Admin B') => {
    setConfig((prev) => ({ ...prev, signedInAdmin }));
  };

  const setPortalPreviewType = (portalPreviewType: 'Driver' | 'Ambulance' | 'Doctor' | 'Nurse') => {
    setConfig((prev) => ({ ...prev, portalPreviewType }));
  };

  const setPortalLinkState = (portalLinkState: PrototypeConfig['portalLinkState']) => {
    setConfig((prev) => ({ ...prev, portalLinkState }));
  };

  const toggleFeature = (key: keyof PrototypeConfig['features']) => {
    setConfig((prev) => ({
      ...prev,
      features: {
        ...prev.features,
        [key]: !prev.features[key],
      },
    }));
  };

  const refreshData = () => {
    setLastRefresh(new Date());
    setLastUpdatedText('Updated just now');
    showToast({
      type: 'info',
      title: 'Data refreshed',
      message: 'Workspace data synchronized with source of truth.',
    });
  };

  const showToast = (toast: Omit<Toast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const markAllNotificationsRead = () => {
    setUnreadNotificationCount(0);
  };

  const login = (account?: AuthenticatedAccount) => {
    const next = account ? establishSession(account) : getActor();
    setActor(next);
    setIsAuthenticated(true);
  };

  const logout = () => {
    clearSession();
    setActor(null);
    setIsAuthenticated(false);
  };

  const can = (capability: Capability) => hasCapability(actor ?? getSession(), capability);

  return (
    <PrototypeContext.Provider
      value={{
        config,
        setViewState,
        setRole,
        setCrewScenario,
        setSignedInAdmin,
        setPortalPreviewType,
        setPortalLinkState,
        toggleFeature,
        lastUpdatedText,
        refreshData,
        toasts,
        showToast,
        removeToast,
        unreadNotificationCount,
        markAllNotificationsRead,
        isAuthenticated,
        actor,
        can,
        login,
        logout,
      }}
    >
      {children}
    </PrototypeContext.Provider>
  );
};

export const usePrototype = (): PrototypeContextType => {
  const context = useContext(PrototypeContext);
  if (!context) {
    throw new Error('usePrototype must be used within a PrototypeProvider');
  }
  return context;
};

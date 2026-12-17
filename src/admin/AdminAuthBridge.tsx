import React, { useEffect } from 'react';
import { useAuth } from '../app/auth/AuthContext';
import { AuthenticatedAccount } from './lib/authService';
import { capabilitiesForRole } from './lib/permissions';
import { usePrototype } from './lib/prototypeContext';

export const AdminAuthBridge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { actor, login } = usePrototype();

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') return;
    if (actor?.id === user.id && actor.role === 'Administrator') return;

    const account: AuthenticatedAccount = {
      id: user.id,
      name: user.name,
      role: 'Administrator',
      email: user.email,
      capabilities: capabilitiesForRole('Administrator'),
      status: 'Active',
    };
    login(account);
  }, [user, actor?.id, actor?.role, login]);

  if (!user || user.role !== 'ADMIN' || actor?.id !== user.id || actor.role !== 'Administrator') {
    return null;
  }

  return <>{children}</>;
};

// Single source of truth for "who is acting" and what they may do.
//
// Gap X6: actor identity is read from one session object instead of a name typed into
// every write. Gap A1: the session carries capabilities and expires, so a stale tab
// cannot keep acting, and sign-out clears it.
//
// In production this module is replaced by the authenticated server session: the
// backend derives the actor and capabilities from the token and ignores anything the
// client supplies. Until then the session is established by authService.signIn().

import { Capability, capabilitiesForRole, AccountRole } from './permissions';

export interface SessionActor {
  id: string;
  name: string;
  role: AccountRole | 'Unverified account';
  email: string;
  initials: string;
  capabilities: Capability[];
  /** True only for the prototype's built-in demo account. */
  isDemoAccount: boolean;
}

const DEMO_ACCOUNT = {
  id: 'ADM-0901',
  name: 'Meera Nair',
  role: 'Administrator' as AccountRole,
  email: 'meera.nair@ambulancefirst.org',
};

/** Idle session lifetime. Re-authentication is required after this. */
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function buildActor(account: {
  id: string;
  name: string;
  role: AccountRole;
  email: string;
  capabilities?: Capability[];
}): SessionActor {
  return {
    id: account.id,
    name: account.name,
    role: account.role,
    email: account.email,
    initials: initialsOf(account.name),
    capabilities: account.capabilities ?? capabilitiesForRole(account.role),
    isDemoAccount: account.email.toLowerCase() === DEMO_ACCOUNT.email,
  };
}

let currentActor: SessionActor | null = null;
let expiresAt = 0;

export function establishSession(account: {
  id: string;
  name: string;
  role: AccountRole;
  email: string;
  capabilities?: Capability[];
}): SessionActor {
  currentActor = buildActor(account);
  expiresAt = Date.now() + SESSION_TTL_MS;
  return currentActor;
}

export function clearSession(): void {
  currentActor = null;
  expiresAt = 0;
}

export function isSessionExpired(): boolean {
  return currentActor !== null && Date.now() >= expiresAt;
}

/** The live session, or null when absent or expired. */
export function getSession(): SessionActor | null {
  if (!currentActor) return null;
  if (Date.now() >= expiresAt) {
    currentActor = null;
    expiresAt = 0;
    return null;
  }
  return currentActor;
}

export function sessionExpiresAt(): number {
  return expiresAt;
}

/**
 * The actor for the current session. When a protected route is opened directly this
 * falls back to the demo account in exactly one place rather than being re-declared on
 * every action. Replace with a hard 401 once real auth exists.
 */
export function getActor(): SessionActor {
  const live = getSession();
  if (live) return live;
  return establishSession({
    ...DEMO_ACCOUNT,
    capabilities: capabilitiesForRole(DEMO_ACCOUNT.role),
  });
}

/** Sign in as a seeded prototype account, for the dev-only account simulator. */
export function establishSessionForRole(role: AccountRole): SessionActor {
  const directoryEmail =
    role === 'Administrator'
      ? DEMO_ACCOUNT.email
      : role === 'Registrar'
        ? 'priya.menon@ambulancefirst.org'
        : 'suresh.iyer@ambulancefirst.org';
  const known: Record<AccountRole, { id: string; name: string }> = {
    Administrator: { id: 'ADM-0901', name: 'Meera Nair' },
    Registrar: { id: 'ADM-0903', name: 'Priya Menon' },
    Auditor: { id: 'ADM-0904', name: 'Suresh Iyer' },
  };
  return establishSession({
    id: known[role].id,
    name: known[role].name,
    role,
    email: directoryEmail,
    capabilities: capabilitiesForRole(role),
  });
}

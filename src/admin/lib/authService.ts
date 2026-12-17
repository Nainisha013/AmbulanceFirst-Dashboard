// Gap A1: replace the fake login with a real credential check.
//
// What this fixes here: the sign-in form no longer accepts any non-empty email and
// password. Credentials are verified against a seeded account directory, suspended
// accounts are refused, unknown accounts and wrong passwords return the same generic
// code (no account enumeration), and the resulting session carries capabilities.
//
// What this is NOT: real security. The account directory is a client-side fixture and
// the digest below is a non-cryptographic integrity check, not password hashing. This
// module defines the interface Supabase Auth (or a server sign-in function) must
// satisfy: it must run server-side, hash properly, and issue the session the rest of
// the app already reads. Do not ship this as-is to real users.

import { AccountRole, Capability, capabilitiesForRole } from './permissions';

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_SUSPENDED'
  | 'NETWORK_ERROR'
  | 'BACKEND_UNAVAILABLE';

export interface AuthenticatedAccount {
  id: string;
  name: string;
  role: AccountRole;
  email: string;
  capabilities: Capability[];
  status: 'Active' | 'Suspended';
}

export type SignInResult =
  | { ok: true; account: AuthenticatedAccount }
  | { ok: false; code: AuthErrorCode; message: string };

// Prototype account directory. Passwords exist only to build the digest below and are
// dropped immediately; they are never stored on the account object.
const ACCOUNT_FIXTURES: Array<{
  id: string;
  name: string;
  role: AccountRole;
  email: string;
  password: string;
  status: 'Active' | 'Suspended';
}> = [
  {
    id: 'ADM-0901',
    name: 'Meera Nair',
    role: 'Administrator',
    email: 'meera.nair@ambulancefirst.org',
    password: 'Ambulance#2026',
    status: 'Active',
  },
  {
    id: 'ADM-0902',
    name: 'Arjun Rao',
    role: 'Administrator',
    email: 'arjun.rao@ambulancefirst.org',
    password: 'Ambulance#2026',
    status: 'Active',
  },
  {
    id: 'ADM-0903',
    name: 'Priya Menon',
    role: 'Registrar',
    email: 'priya.menon@ambulancefirst.org',
    password: 'Register#2026',
    status: 'Active',
  },
  {
    id: 'ADM-0904',
    name: 'Suresh Iyer',
    role: 'Auditor',
    email: 'suresh.iyer@ambulancefirst.org',
    password: 'Audit#2026',
    status: 'Suspended',
  },
];

/**
 * Non-cryptographic digest, used only to avoid keeping plaintext passwords in memory.
 * Replace with the server's password verification. Never treat this as hashing.
 */
function digest(email: string, password: string): string {
  const input = `${email.trim().toLowerCase()}::${password}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `p1:${hash.toString(16).padStart(8, '0')}`;
}

interface StoredAccount extends Omit<AuthenticatedAccount, 'capabilities'> {
  credentialDigest: string;
}

const ACCOUNT_DIRECTORY: StoredAccount[] = ACCOUNT_FIXTURES.map(
  ({ password, ...account }) => ({
    ...account,
    credentialDigest: digest(account.email, password),
  })
);

export function getAccountDirectory(): Array<Omit<StoredAccount, 'credentialDigest'>> {
  return ACCOUNT_DIRECTORY.map(({ credentialDigest, ...account }) => account);
}

export function findAccountByEmail(email: string): Omit<StoredAccount, 'credentialDigest'> | null {
  const normalized = email.trim().toLowerCase();
  const found = ACCOUNT_DIRECTORY.find((a) => a.email.toLowerCase() === normalized);
  if (!found) return null;
  const { credentialDigest, ...account } = found;
  return account;
}

/**
 * Verify credentials. The generic INVALID_CREDENTIALS code covers both an unknown
 * account and a wrong password so the form cannot be used to enumerate accounts.
 */
export async function signIn(
  email: string,
  password: string,
  options?: { simulateNetworkFailure?: boolean }
): Promise<SignInResult> {
  await new Promise((resolve) => setTimeout(resolve, 450));

  if (options?.simulateNetworkFailure) {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the authorization service. Your credentials were not checked.',
    };
  }

  if (!email.trim() || !password) {
    return {
      ok: false,
      code: 'INVALID_CREDENTIALS',
      message: 'Enter your work email and password.',
    };
  }

  const account = ACCOUNT_DIRECTORY.find(
    (a) => a.email.toLowerCase() === email.trim().toLowerCase()
  );

  const digestMatches = account ? account.credentialDigest === digest(email, password) : false;

  if (!account || !digestMatches) {
    return {
      ok: false,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid credentials. Check your email or password.',
    };
  }

  if (account.status === 'Suspended') {
    return {
      ok: false,
      code: 'ACCOUNT_SUSPENDED',
      message: 'This account is suspended. Contact an Administrator to restore access.',
    };
  }

  return {
    ok: true,
    account: {
      id: account.id,
      name: account.name,
      role: account.role,
      email: account.email,
      status: account.status,
      capabilities: capabilitiesForRole(account.role),
    },
  };
}

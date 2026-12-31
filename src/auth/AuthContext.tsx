import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createId } from '../utils';
import {
  AuthSession,
  clearSession,
  loadAccounts,
  loadSession,
  saveAccounts,
  saveSession,
  StoredAccount,
} from './authStorage';
import {
  constantTimeEqual,
  evaluatePassword,
  generateSalt,
  hashPassword,
  isValidEmail,
  normalizeEmail,
} from './crypto';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

export interface AuthResult {
  ok: boolean;
  error?: string;
}

export interface ProfileUpdates {
  name: string;
  email: string;
  college?: string;
  role?: string;
  bio?: string;
}

interface AuthContextValue {
  user: AuthSession | null;
  authHydrated: boolean;
  lockoutSeconds: number;
  hasRegisteredAccounts: boolean;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  updateProfile: (updates: ProfileUpdates) => Promise<AuthResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthSession | null>(null);
  const [authHydrated, setAuthHydrated] = useState(false);
  const [hasRegisteredAccounts, setHasRegisteredAccounts] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadSession(), loadAccounts()])
      .then(([session, accounts]) => {
        if (!mounted) return;
        setHasRegisteredAccounts(accounts.length > 0);
        if (session && accounts.some((a) => a.id === session.userId)) {
          setUser(session);
        } else {
          setUser(null);
        }
      })
      .finally(() => {
        if (mounted) setAuthHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!lockoutUntil) {
      setLockoutSeconds(0);
      return;
    }

    const tick = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockoutUntil(null);
        setLockoutSeconds(0);
        setFailedAttempts(0);
      } else {
        setLockoutSeconds(remaining);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [lockoutUntil]);

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<AuthResult> => {
      const trimmedName = name.trim();
      const cleanEmail = normalizeEmail(email);

      if (trimmedName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      const pwCheck = evaluatePassword(password);
      if (!pwCheck.valid) {
        return {
          ok: false,
          error:
            'Password must be 8+ chars with uppercase, lowercase, and a number.',
        };
      }

      const accounts = await loadAccounts();
      if (accounts.some((a) => a.email === cleanEmail)) {
        return {
          ok: false,
          error: 'An account with this email already exists. Please sign in.',
        };
      }

      const salt = await generateSalt(16);
      const passwordHash = await hashPassword(password, salt);

      const newAccount: StoredAccount = {
        id: createId('usr'),
        name: trimmedName,
        email: cleanEmail,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      const updated = [...accounts, newAccount];
      await saveAccounts(updated);

      const session: AuthSession = {
        userId: newAccount.id,
        email: newAccount.email,
        name: newAccount.name,
        signedInAt: new Date().toISOString(),
      };
      await saveSession(session);

      setHasRegisteredAccounts(true);
      setFailedAttempts(0);
      setLockoutUntil(null);
      setUser(session);
      return { ok: true };
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (lockoutUntil && Date.now() < lockoutUntil) {
        const wait = Math.ceil((lockoutUntil - Date.now()) / 1000);
        return {
          ok: false,
          error: `Too many attempts. Try again in ${wait}s.`,
        };
      }

      const cleanEmail = normalizeEmail(email);
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (!password) {
        return { ok: false, error: 'Please enter your password.' };
      }

      const accounts = await loadAccounts();
      const match = accounts.find((a) => a.email === cleanEmail);

      // Compute hash even when account doesn't exist to reduce timing hints.
      const salt = match?.salt ?? 'planiva_dummy_salt_0000';
      const candidateHash = await hashPassword(password, salt);
      const valid =
        Boolean(match) &&
        constantTimeEqual(candidateHash, match?.passwordHash ?? '');

      if (!valid || !match) {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
          setLockoutUntil(Date.now() + LOCKOUT_SECONDS * 1000);
          return {
            ok: false,
            error: `Too many failed attempts. Locked for ${LOCKOUT_SECONDS}s.`,
          };
        }
        const left = MAX_FAILED_ATTEMPTS - nextAttempts;
        return {
          ok: false,
          error: `Invalid email or password (${left} ${
            left === 1 ? 'try' : 'tries'
          } left).`,
        };
      }

      const session: AuthSession = {
        userId: match.id,
        email: match.email,
        name: match.name,
        college: match.college,
        role: match.role,
        bio: match.bio,
        signedInAt: new Date().toISOString(),
      };
      await saveSession(session);

      setFailedAttempts(0);
      setLockoutUntil(null);
      setUser(session);
      return { ok: true };
    },
    [failedAttempts, lockoutUntil]
  );

  const updateProfile = useCallback(
    async (updates: ProfileUpdates): Promise<AuthResult> => {
      if (!user) return { ok: false, error: 'Not signed in.' };

      const trimmedName = updates.name.trim();
      const cleanEmail = normalizeEmail(updates.email);

      if (trimmedName.length < 2) {
        return { ok: false, error: 'Name must be at least 2 characters.' };
      }
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }

      const accounts = await loadAccounts();
      const conflict = accounts.some(
        (a) => a.id !== user.userId && a.email === cleanEmail
      );
      if (conflict) {
        return {
          ok: false,
          error: 'Another account already uses that email address.',
        };
      }

      const updatedFields = {
        name: trimmedName,
        email: cleanEmail,
        college: updates.college?.trim() || undefined,
        role: updates.role?.trim() || undefined,
        bio: updates.bio?.trim() || undefined,
      };

      const nextAccounts = accounts.map((a) =>
        a.id === user.userId ? { ...a, ...updatedFields } : a
      );
      await saveAccounts(nextAccounts);

      const nextSession: AuthSession = {
        ...user,
        ...updatedFields,
      };
      await saveSession(nextSession);
      setUser(nextSession);
      return { ok: true };
    },
    [user]
  );

  const logout = useCallback(async () => {
    await clearSession();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authHydrated,
      lockoutSeconds,
      hasRegisteredAccounts,
      register,
      login,
      updateProfile,
      logout,
    }),
    [
      user,
      authHydrated,
      lockoutSeconds,
      hasRegisteredAccounts,
      register,
      login,
      updateProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  college?: string;
  role?: string;
  bio?: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  college?: string;
  role?: string;
  bio?: string;
  signedInAt: string;
}

const ACCOUNTS_KEY = 'planiva_auth_accounts_v1';
const SESSION_KEY = 'planiva_auth_session_v1';

async function readItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return await AsyncStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
  });
}

async function removeItem(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  } catch {
    // Ignore cleanup errors gracefully.
  }
}

export async function loadAccounts(): Promise<StoredAccount[]> {
  const raw = await readItem(ACCOUNTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

export async function saveAccounts(accounts: StoredAccount[]): Promise<void> {
  await writeItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function loadSession(): Promise<AuthSession | null> {
  const raw = await readItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (!parsed.userId || !parsed.email || !parsed.name) return null;
    return {
      userId: parsed.userId,
      email: parsed.email,
      name: parsed.name,
      college: parsed.college,
      role: parsed.role,
      bio: parsed.bio,
      signedInAt: parsed.signedInAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function saveSession(session: AuthSession): Promise<void> {
  await writeItem(SESSION_KEY, JSON.stringify(session));
}

export async function clearSession(): Promise<void> {
  await removeItem(SESSION_KEY);
}

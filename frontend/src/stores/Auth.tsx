import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../api';
import type { User } from '../types';
interface AuthState {
  user: User | null;
  ready: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}
const Context = createContext<AuthState | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api<{ user: User | null }>('/auth/me').then(r => setUser(r.user)).catch(() => setUser(null)).finally(() => setReady(true));
  }, []);
  async function logout() { await api('/auth/logout', 'POST'); setUser(null); }
  return <Context.Provider value={{ user, ready, setUser, logout }}>{children}</Context.Provider>;
}
export function useAuth() {
  const context = useContext(Context);
  if (!context) throw new Error('AuthProvider missing');
  return context;
}

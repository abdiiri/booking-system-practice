import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase';

export type Role = 'owner' | 'admin' | 'staff' | 'instructor' | 'student';
export interface Company {
  id: string; slug: string; name: string; tagline: string | null; about: string | null; logo_url: string | null;
  primary_color: string; secondary_color: string; accent_color: string;
  phone: string | null; email: string | null; address: string | null; whatsapp: string | null;
  ticket_terms?: string | null; is_active?: boolean;
}
export interface Membership { role: Role; company: Company }

interface Ctx {
  user: User | null; loading: boolean; memberships: Membership[]; isPlatformAdmin: boolean; mustChangePassword: boolean;
  signIn: (e: string, p: string) => Promise<{ error: Error | null }>;
  signUp: (e: string, p: string, name: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>; refresh: () => Promise<void>;
}
const AuthContext = createContext<Ctx | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);

  const load = useCallback(async (uid?: string) => {
    if (!uid) { setMemberships([]); setIsPlatformAdmin(false); return; }
    supabase.rpc('is_platform_admin').then(({ data, error }) => setIsPlatformAdmin(!error && data === true));
    const { data } = await supabase.from('company_members').select('role, company:companies(*)').eq('user_id', uid);
    setMemberships(((data as unknown as Membership[]) || []).filter((m) => m.company));
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      setTimeout(() => load(session?.user?.id).finally(() => setLoading(false)), 0);
    });
    return () => subscription.unsubscribe();
  }, [load]);

  const value: Ctx = {
    user, loading, memberships, isPlatformAdmin,
    mustChangePassword: user?.app_metadata?.must_change_password === true,
    signIn: async (email, password) => ({ error: (await supabase.auth.signInWithPassword({ email, password })).error }),
    signUp: async (email, password, name) => ({
      error: (await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { full_name: name } } })).error,
    }),
    signOut: async () => { await supabase.auth.signOut(); setMemberships([]); setIsPlatformAdmin(false); },
    refresh: () => load(user?.id),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const c = useContext(AuthContext);
  if (!c) throw new Error('useAuth must be used within an AuthProvider');
  return c;
};

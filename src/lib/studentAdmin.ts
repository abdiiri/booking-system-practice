import { supabase } from '@/integrations/supabase';

/** Calls the secure `student-admin` Edge Function. Throws an Error with a readable message. */
export async function studentAdmin<T = any>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('student-admin', { body });
  if (error) {
    let msg = error.message;
    try { const j = await (error as any).context?.json(); if (j?.error) msg = j.error; } catch { /* keep default */ }
    if (/Failed to send|not found|404/i.test(msg)) msg = 'The student-admin function is not deployed yet (see setup steps).';
    throw new Error(msg);
  }
  return data as T;
}

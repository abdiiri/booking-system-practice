import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase';
import { useAuth } from '@/hooks/useAuth';
import { studentAdmin } from '@/lib/studentAdmin';
import { PLATFORM_NAME } from '@/lib/brand';

const ChangePassword = () => {
  const { user, memberships, mustChangePassword, signOut } = useAuth();
  const nav = useNavigate();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (pw.length < 8) return toast.error('Use at least 8 characters');
    if (pw !== pw2) return toast.error('The two passwords do not match');
    setBusy(true);
    try {
      await studentAdmin({ action: 'set-password', password: pw });
      const { error } = await supabase.auth.signInWithPassword({ email: user!.email!, password: pw });   // refreshes the session
      if (error) throw error;
      toast.success('Password changed');
      nav(memberships.some((m) => m.role !== 'student') ? '/dashboard' : '/training', { replace: true });
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen hero-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 shadow-2xl space-y-4">
        <div className="flex items-center gap-2 font-poppins font-bold text-lg"><Plane className="w-5 h-5 text-accent" /> {PLATFORM_NAME}</div>
        <div><h1 className="text-2xl">{mustChangePassword ? 'Choose your new password' : 'Change password'}</h1>
          {mustChangePassword && <p className="text-sm text-muted-foreground mt-1">You signed in with a temporary password. Choose your own before you continue.</p>}</div>
        <div className="space-y-1"><Label>New password (8+ characters)</Label><Input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        <div className="space-y-1"><Label>Repeat new password</Label><Input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} /></div>
        <Button className="w-full" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save and continue'}</Button>
        <button className="text-xs text-muted-foreground underline" onClick={signOut}>Sign out</button>
      </div>
    </div>
  );
};
export default ChangePassword;

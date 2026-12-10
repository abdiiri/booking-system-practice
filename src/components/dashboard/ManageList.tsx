import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Trash2, Pencil, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase';

export interface Field { key: string; label: string; type?: 'text' | 'number' | 'textarea' | 'image' }
type Row = Record<string, any>;

export async function uploadAsset(companyId: string, file: File) {
  const path = `${companyId}/${crypto.randomUUID()}.${file.name.split('.').pop()}`;
  const { error } = await supabase.storage.from('company-assets').upload(path, file);
  if (error) throw error;
  return supabase.storage.from('company-assets').getPublicUrl(path).data.publicUrl;
}

const ManageList = ({ table, companyId, fields }: { table: string; companyId: string; fields: Field[] }) => {
  const [rows, setRows] = useState<Row[]>([]);
  const [edit, setEdit] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const refresh = useCallback(async () => {
    const { data } = await supabase.from(table).select('*').eq('company_id', companyId).order('display_order').order('created_at');
    setRows(data || []);
  }, [table, companyId]);
  useEffect(() => { refresh(); setEdit(null); }, [refresh]);

  const save = async () => {
    if (!edit) return;
    setSaving(true);
    const { id, created_at, ...rest } = edit;
    const payload = { ...rest, company_id: companyId };
    const { error } = id ? await supabase.from(table).update(payload).eq('id', id) : await supabase.from(table).insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success('Saved'); setEdit(null); refresh();
  };
  const remove = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) toast.error(error.message); else refresh();
  };
  const upload = async (key: string, file?: File) => {
    if (!file) return;
    try { setEdit((e) => ({ ...e, [key]: '' })); const url = await uploadAsset(companyId, file); setEdit((e) => ({ ...e, [key]: url })); }
    catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-4">
      <Button onClick={() => setEdit({ is_active: true, display_order: rows.length + 1 })}><Plus className="w-4 h-4 mr-1" /> Add</Button>
      {edit && (
        <div className="rounded-2xl border bg-card p-5 grid md:grid-cols-2 gap-3">
          {fields.map((f) => (
            <div key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className="text-xs text-muted-foreground">{f.label}</label>
              {f.type === 'textarea' ? <Textarea value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                : f.type === 'image' ? <div className="flex items-center gap-3">{edit[f.key] && <img src={edit[f.key]} className="h-10 w-10 rounded object-cover" />}<Input type="file" accept="image/*" onChange={(e) => upload(f.key, e.target.files?.[0])} /></div>
                : <Input type={f.type === 'number' ? 'number' : 'text'} value={edit[f.key] ?? ''} onChange={(e) => setEdit({ ...edit, [f.key]: f.type === 'number' ? (e.target.value === '' ? null : +e.target.value) : e.target.value })} />}
            </div>
          ))}
          <label className="flex items-center gap-2 text-sm"><Switch checked={!!edit.is_active} onCheckedChange={(v) => setEdit({ ...edit, is_active: v })} /> Visible on website</label>
          <div className="md:col-span-2 flex gap-2"><Button disabled={saving} onClick={save}>Save</Button><Button variant="ghost" onClick={() => setEdit(null)}>Cancel</Button></div>
        </div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border bg-card p-3 flex gap-3 items-center">
            {(r.image_url) && <img src={r.image_url} className="h-12 w-12 rounded-lg object-cover" />}
            <div className="flex-1 min-w-0"><p className="font-medium truncate">{r.title || '(untitled)'}</p><p className="text-xs text-muted-foreground">{r.is_active ? 'Visible' : 'Hidden'}</p></div>
            <Button size="icon" variant="ghost" onClick={() => setEdit(r)}><Pencil className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" onClick={() => remove(r.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
          </div>
        ))}
        {!rows.length && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
      </div>
    </div>
  );
};
export default ManageList;

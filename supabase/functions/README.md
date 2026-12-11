# Edge Functions

`student-admin/index.ts` creates student logins securely (the service key stays on Supabase).

This is TypeScript code for **Edge Functions**. Do NOT paste it into the SQL Editor.

## Deploy (option 1: dashboard)
Supabase Dashboard > Edge Functions > Deploy a new function > Via Editor
- name: `student-admin`
- paste the contents of `student-admin/index.ts`
- keep "Verify JWT" ON, then Deploy

## Deploy (option 2: command line)
```
npx supabase login
npx supabase functions deploy student-admin --project-ref qvysxvgwhkhqvzvgsgty
```

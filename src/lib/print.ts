import type { TicketBrand } from '@/lib/ticket';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function printHtml(html: string) {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  const d = f.contentDocument!;
  d.open(); d.write(html); d.close();
  setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => f.remove(), 3000); }, 500);
}

export interface Credential { name: string; email: string; password: string }

/** One login slip per student, 3 per A4 page. */
export function credentialsHtml(list: Credential[], brand: TicketBrand, loginUrl: string) {
  const c = /^#[0-9a-f]{6}$/i.test(brand.primary_color || '') ? brand.primary_color! : '#2563eb';
  const slip = (s: Credential) => `<div class="slip"><div class="h">${brand.logo_url ? `<img src="${esc(brand.logo_url)}" alt="">` : ''}<b>${esc(brand.name)}</b><span>STUDENT LOGIN</span></div>
    <table><tr><td>Name</td><th>${esc(s.name)}</th></tr><tr><td>Website</td><th>${esc(loginUrl)}</th></tr><tr><td>Email</td><th>${esc(s.email)}</th></tr><tr><td>Temporary password</td><th class="m">${esc(s.password)}</th></tr></table>
    <ol><li>Open the website and choose <b>Sign in</b>.</li><li>Type your email and temporary password.</li><li>You will be asked to choose a <b>new password</b> straight away. Keep it private.</li><li>Then open <b>Training</b> and start Lesson 1.</li></ol></div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>Student logins</title><style>
  body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#0f172a}.slip{width:190mm;margin:0 auto;padding:6mm 5mm;border-bottom:1px dashed #94a3b8;page-break-inside:avoid;height:88mm;overflow:hidden}
  .h{display:flex;align-items:center;gap:10px;border-bottom:3px solid ${c};padding-bottom:6px;margin-bottom:6px}.h img{height:34px;max-width:90px;object-fit:contain}.h span{margin-left:auto;background:${c};color:#fff;font-size:11px;padding:4px 8px;border-radius:6px}
  table{border-collapse:collapse;font-size:13px}td{color:#64748b;padding:2px 14px 2px 0}th{text-align:left}.m{font-family:Courier New,monospace;font-size:16px;letter-spacing:.08em}ol{font-size:11px;margin:6px 0 0;padding-left:18px;color:#334155}@page{size:A4;margin:8mm}</style></head><body>${list.map(slip).join('')}</body></html>`;
}

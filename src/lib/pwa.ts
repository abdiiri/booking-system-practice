import { toast } from 'sonner';

/* ---- install prompt: captured at module load because the browser can fire it before React mounts ---- */
interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; notify(); });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });
}

export const subscribeInstall = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const canPromptInstall = () => !!deferred;
export const isStandalone = () => typeof window !== 'undefined' && (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true);
export const isIOS = () => typeof navigator !== 'undefined' && (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
export async function promptInstall() {
  if (!deferred) return false;
  await deferred.prompt();
  const { outcome } = await deferred.userChoice;
  deferred = null; notify();
  return outcome === 'accepted';
}

/* ---- service worker (production only, so development never serves stale files) ---- */
export function registerPWA() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  const hadController = !!navigator.serviceWorker.controller;
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/sw.js');
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController) toast('A new version of the app is ready', { duration: Infinity, action: { label: 'Reload', onClick: () => window.location.reload() } });
      });
      const reg = await navigator.serviceWorker.ready;
      // save the files this page already loaded, so the app also opens offline after the very first visit
      const urls = performance.getEntriesByType('resource').map((r) => r.name).filter((n) => n.startsWith(window.location.origin + '/assets/'));
      reg.active?.postMessage({ type: 'CACHE_URLS', urls });
    } catch { /* offline support is optional */ }
  });
}

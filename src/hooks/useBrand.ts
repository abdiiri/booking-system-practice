import { useEffect } from 'react';
import { hexToHsl } from '@/lib/color';
import type { Company } from '@/hooks/useAuth';

/** Applies a company's colours to the whole UI while the component is mounted. */
export function useBrand(c?: Pick<Company, 'primary_color' | 'secondary_color' | 'accent_color'> | null) {
  useEffect(() => {
    if (!c) return;
    const r = document.documentElement.style;
    r.setProperty('--primary', hexToHsl(c.primary_color));
    r.setProperty('--ring', hexToHsl(c.primary_color));
    r.setProperty('--secondary', hexToHsl(c.secondary_color));
    r.setProperty('--accent', hexToHsl(c.accent_color));
    return () => ['--primary', '--ring', '--secondary', '--accent'].forEach((k) => r.removeProperty(k));
  }, [c?.primary_color, c?.secondary_color, c?.accent_color]);
}

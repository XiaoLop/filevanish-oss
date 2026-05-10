import { useEffect, useState } from 'react';

export interface ThemeSettings {
  primaryColor: string;
  primaryForeground: string;
  backgroundColor: string;
  companyName: string;
  logoUrl?: string;
  radius: string;
}

export function useTheme() {
  const [settings, setSettings] = useState<ThemeSettings>({
    primaryColor: '#6366F1',
    primaryForeground: '#FFFFFF',
    backgroundColor: '#09090B',
    companyName: 'FileVanish',
    radius: '0.75rem',
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', settings.primaryColor);
    root.style.setProperty('--color-primary-foreground', settings.primaryForeground);
    root.style.setProperty('--color-background', settings.backgroundColor);
    root.style.setProperty('--radius', settings.radius);
  }, [settings]);

  return { settings, setSettings };
}

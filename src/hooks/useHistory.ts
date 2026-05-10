import { useState, useEffect, useCallback } from 'react';

export interface HandoverHistory {
  id: string;
  filename: string;
  url: string;
  share_url?: string;
  passphrase?: string;
  timestamp: number;
  expiresAt?: number;
  deleteToken?: string;
  type?: 'share' | 'request' | 'qr';
}

export function useHistory() {
  const [history, setHistory] = useState<HandoverHistory[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const saved = localStorage.getItem('filevanish_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse history:', e);
      }
    }

    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json() as { user: { id: string } | null };
        if (data.user) {
          const vaultRes = await fetch('/api/vault', { credentials: 'include' });
          if (vaultRes.ok) {
            const vaultData = await vaultRes.json() as { ok: boolean; files: any[]; stats: Record<string, any> };
            if (vaultData.ok && vaultData.files.length > 0) {
              const serverHistory: HandoverHistory[] = vaultData.files.map((f: any) => ({
                id: f.id as string,
                filename: f.filename as string,
                url: `/s/${f.slug || f.id}`,
                timestamp: f.created_at as number,
                expiresAt: f.expires_at as number | undefined,
                type: 'share' as const,
              }));

              const localIds = new Set((saved ? JSON.parse(saved) : []).map((h: HandoverHistory) => h.id));
              const merged = [
                ...serverHistory.filter((s: HandoverHistory) => !localIds.has(s.id)),
                ...(saved ? JSON.parse(saved) : []),
              ].slice(0, 50);

              setHistory(merged);
              localStorage.setItem('filevanish_history', JSON.stringify(merged));
            }
          }
        }
      }
    } catch (e) {
      // Server sync failed silently — local history still works
    }
  };

  const addToHistory = useCallback((item: HandoverHistory) => {
    setHistory((prev) => {
      const updated = [item, ...prev].slice(0, 50);
      localStorage.setItem('filevanish_history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFromHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('filevanish_history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateHistory = useCallback((id: string, updates: Partial<HandoverHistory>) => {
    setHistory((prev) => {
      const updated = prev.map(item => item.id === id ? { ...item, ...updates } : item);
      localStorage.setItem('filevanish_history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem('filevanish_history');
  }, []);

  return { history, addToHistory, removeFromHistory, updateHistory, clearHistory };
}

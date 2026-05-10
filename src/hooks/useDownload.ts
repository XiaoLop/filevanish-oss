import { useState, useCallback } from 'react';

export interface FileMeta {
  id: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  encryption_mode: string;
  iv: string;
  salt: string | null;
  key_iv: string | null;
  encrypted_key: string | null;
  sha256_hash: string;
  downloads: number;
  expires_at?: number;
  burn_after_reading: number;
  retrieval_step: number;
  }

export function useDownload() {
  const [loading, setLoading] = useState(false);
  const [decrypting, setDecrypting] = useState(false);
  const [meta, setMeta] = useState<FileMeta | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMeta = useCallback(async (id: string, passwordHash?: string): Promise<FileMeta | null> => {
    setLoading(true);
    setError(null);
    try {
      let url = `/api/meta/${id}`;
      if (passwordHash) {
        url += `?ph=${encodeURIComponent(passwordHash)}`;
      }
      
      const res = await fetch(url);
      const data = (await res.json()) as { ok: boolean; file: FileMeta; error?: string };
      
      if (!data.ok) {
        if (res.status === 429) {
          setError('Too many failed attempts. Please try again in 30 minutes.');
        } else {
          setError(data.error || 'Failed to load file');
        }
        return null;
      }
      setMeta(data.file);
      return data.file;
    } catch (e) {
      setError('Network error');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const downloadEncrypted = useCallback(async (id: string, passwordHash?: string): Promise<ArrayBuffer | null> => {
    setDecrypting(true);
    setError(null);
    try {
      let url = `/d/${id}`;
      if (passwordHash) {
        url += `?ph=${encodeURIComponent(passwordHash)}`;
      }
      
      const res = await fetch(url, { method: 'POST' });
      if (!res.ok) {
        if (res.status === 429) {
          setError('Too many failed attempts. Please try again in 30 minutes.');
        } else {
          setError(res.status === 410 ? 'Link expired or already burned' : 'Download failed');
        }
        return null;
      }
      return await res.arrayBuffer();
    } catch (e) {
      setError('Network error during download');
      return null;
    } finally {
      setDecrypting(false);
    }
  }, []);

  return { loading, decrypting, meta, error, fetchMeta, downloadEncrypted };
}

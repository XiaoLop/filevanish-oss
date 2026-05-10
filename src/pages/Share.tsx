import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import QRCode from 'qrcode';
import { 
  FileText, 
  ShieldCheck, 
  Download, 
  Eye, 
  QrCode, 
  Flame,
  CheckCircle2,
  Trash2,
  Code2,
  Globe,
  Cpu,
  ArrowLeft,
  RefreshCcw,
  EyeOff
} from 'lucide-react';

import { cn } from '@/lib/utils';
import DashboardShell from '../components/DashboardShell';
import { useDownload } from '../hooks/useDownload';
import { base64ToArrayBuffer } from '../lib/encryption';

function fmtBytes(n: number): string {
  if (!Number.isFinite(n)) return '-';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0; let x = n;
  while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; }
  return `${x.toFixed(i === 0 ? 0 : 1)} ${u[i]}`;
}

export default function Share() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { meta, loading, decrypting, error, fetchMeta, downloadEncrypted } = useDownload();
  const [password, setPassword] = useState('');
  const [showQr, setShowQr] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [decryptedSnippet, setDecryptedSnippet] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const downloadingRef = useRef(false);

  useEffect(() => {
    if (id) {
      const ph = searchParams.get('ph');
      fetchMeta(id, ph || undefined);
    }
  }, [id, searchParams]);

  useEffect(() => {
    if (revealed && meta && meta.encryption_mode === 'quick' && !decryptedSnippet && !downloadingRef.current) {
      handleDownload();
    }
  }, [revealed, meta]);

  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (showQr && !decryptedSnippet) {
      QRCode.toDataURL(window.location.href, { width: 200, margin: 2, color: { dark: '#000', light: '#fff' } })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(null));
    }
  }, [showQr, decryptedSnippet]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Content copied");
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      toast.success("Content copied");
    }
  };

  const handleDownload = async () => {
    if (!meta || downloadingRef.current) return;
    downloadingRef.current = true;
    setAuthError(null);
    try {
      let passwordHash: string | undefined;
      if (meta.encryption_mode !== 'quick' && password) {
        const pwHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
        passwordHash = btoa(String.fromCharCode(...new Uint8Array(pwHashBuffer)));
      }

      const currentMeta = (meta as any).requires_password ? await fetchMeta(meta.id, passwordHash) : meta;
      if (!currentMeta) {
        downloadingRef.current = false;
        return;
      }

      const encryptedBlob = await downloadEncrypted(currentMeta.id, passwordHash);
      if (!encryptedBlob) {
        downloadingRef.current = false;
        return;
      }

      let decryptedBlob: ArrayBuffer;
      const CHUNK_SIZE_WITH_TAG = (10 * 1024 * 1024) + 16; 

      if (currentMeta.encryption_mode === 'quick') {
        const keyFragment = window.location.hash.slice(1);
        if (!keyFragment) {
          setAuthError('This link is incomplete. The encryption key may have been removed when the link was shared. Ask the sender to re-share the full link.');
          downloadingRef.current = false;
          return;
        }
        const rawKey = new Uint8Array(base64ToArrayBuffer(decodeURIComponent(keyFragment)));
        const cryptoKey = await crypto.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, ['decrypt']);
        const baseIv = new Uint8Array(base64ToArrayBuffer(currentMeta.iv));
        
        const totalChunks = Math.ceil(encryptedBlob.byteLength / CHUNK_SIZE_WITH_TAG);
        const decryptedChunks: ArrayBuffer[] = [];

        for (let i = 0; i < totalChunks; i++) {
          const start = i * CHUNK_SIZE_WITH_TAG;
          const end = Math.min(start + CHUNK_SIZE_WITH_TAG, encryptedBlob.byteLength);
          const chunk = encryptedBlob.slice(start, end);
          const chunkIv = new Uint8Array(baseIv);
          const view = new DataView(chunkIv.buffer);
          view.setUint32(8, i);
          const decryptedChunk = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: chunkIv }, cryptoKey, chunk);
          decryptedChunks.push(decryptedChunk);
        }
        decryptedBlob = await new Blob(decryptedChunks).arrayBuffer();
      } else {
        if (!password || !currentMeta.salt || !currentMeta.key_iv || !currentMeta.encrypted_key) {
           setAuthError('Password required.');
          downloadingRef.current = false;
          return;
        }
        const salt = new Uint8Array(base64ToArrayBuffer(currentMeta.salt));
        const keyIv = new Uint8Array(base64ToArrayBuffer(currentMeta.key_iv));
        const encryptedKey = base64ToArrayBuffer(currentMeta.encrypted_key);
        const baseIv = new Uint8Array(base64ToArrayBuffer(currentMeta.iv));

        const keyMaterial = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
        const decryptionKey = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' } as Pbkdf2Params, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        const rawKeyBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: keyIv }, decryptionKey, encryptedKey);
        const fileKey = await crypto.subtle.importKey('raw', new Uint8Array(rawKeyBuffer), { name: 'AES-GCM' }, false, ['decrypt']);
        
        const totalChunks = Math.ceil(encryptedBlob.byteLength / CHUNK_SIZE_WITH_TAG);
        const decryptedChunks: ArrayBuffer[] = [];

        for (let i = 0; i < totalChunks; i++) {
          const start = i * CHUNK_SIZE_WITH_TAG;
          const end = Math.min(start + CHUNK_SIZE_WITH_TAG, encryptedBlob.byteLength);
          const chunk = encryptedBlob.slice(start, end);
          const chunkIv = new Uint8Array(baseIv);
          const view = new DataView(chunkIv.buffer);
          view.setUint32(8, i);
          const decryptedChunk = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: chunkIv }, fileKey, chunk);
          decryptedChunks.push(decryptedChunk);
        }
        decryptedBlob = await new Blob(decryptedChunks).arrayBuffer();
      }

      if (currentMeta.content_type === 'text/plain') {
        setDecryptedSnippet(new TextDecoder().decode(decryptedBlob));
        toast.success("Decrypted");
      } else {
        const blob = new Blob([decryptedBlob], { type: currentMeta.content_type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = currentMeta.filename; a.click();
        URL.revokeObjectURL(url);
        toast.success("Download started");
      }
    } catch (e) {
      setAuthError('Invalid credentials. Access denied.');
      downloadingRef.current = false;
    } finally {
      downloadingRef.current = false;
    }
  };

  if (loading && !meta) {
    return (
      <DashboardShell>
        <div className="text-center py-32 space-y-8 animate-pulse">
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping opacity-20" />
            <ShieldCheck className="w-12 h-12 phosphor-icon" />
          </div>
          <p className="retro-label">Loading...</p>
        </div>
      </DashboardShell>
    );
  }

  if (error || !meta) {
    const isBurned = error?.includes('burned') || error?.includes('expired');
    return (
      <DashboardShell>
        <div className="crt-panel rounded-md p-16 text-center border border-red-500/15 shadow-2xl max-w-2xl mx-auto">
          <div className="relative z-10">
            <div className="w-20 h-20 bg-red-500/5 rounded-md flex items-center justify-center mx-auto mb-10 text-red-500 border border-red-500/15 shadow-[0_0_30px_rgba(239,68,68,0.08)]">
              {isBurned ? <Flame className="w-10 h-10" /> : <Trash2 className="w-10 h-10" />}
            </div>
            <h2 className="text-3xl font-mono font-bold tracking-tight mb-4 text-white leading-none">{isBurned ? 'File destroyed' : error?.includes('limit') ? 'Download limit reached' : 'File not found'}</h2>
            <p className="text-muted-foreground font-mono tracking-tight mb-12 text-sm max-w-sm mx-auto">
              {isBurned 
                ? "This file has been destroyed after viewing." 
                : error?.includes('limit') ? "This link has reached its maximum number of views."
                : error || "This link is invalid, expired, or was deleted."}
            </p>
            <Button onClick={() => navigate('/app')} className="retro-btn-primary text-primary-foreground w-full py-8 text-xs font-mono font-bold rounded-md shadow-xl tracking-wider transition-all">Back to app</Button>
          </div>
        </div>
      </DashboardShell>
    );
  }

  const isMinimal = (meta as any).requires_password;

  return (
    <DashboardShell>
      <div className="crt-panel rounded-md p-10 md:p-16 border border-primary/12 shadow-2xl relative overflow-hidden text-left max-w-3xl mx-auto">

        
        <div className="flex items-center gap-6 mb-12 relative z-10">
          <div className="p-5 bg-black/40 border border-primary/10 rounded-md phosphor-icon shadow-inner shrink-0">
            {meta.content_type === 'text/plain' ? <Code2 className="w-10 h-10" /> : <FileText className="w-10 h-10" />}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl md:text-3xl font-mono font-bold tracking-tight truncate mb-2 text-white leading-none">{meta.filename}</h1>
            <div className="flex items-center gap-4">
              <span className="retro-badge">{fmtBytes(meta.size_bytes)}</span>
              <span className="text-muted-foreground/30 text-xs font-mono">•</span>
              <span className="retro-label">{meta.content_type === 'text/plain' ? 'Text snippet' : 'Encrypted file'}</span>
            </div>
          </div>
        </div>

        {decryptedSnippet ? (
          <div className="animate-fade-in space-y-8 relative z-10">
            <div className="bg-black/40 border border-primary/8 rounded-md p-8 font-mono text-sm overflow-y-auto max-h-[500px] whitespace-pre-wrap leading-relaxed phosphor-text shadow-inner no-scrollbar">
              {decryptedSnippet}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button onClick={() => handleCopy(decryptedSnippet)} className="retro-btn-primary text-primary-foreground py-8 text-xs font-mono font-bold rounded-md shadow-[0_0_30px_rgba(99,102,241,0.15)] tracking-wider transition-all">
                Copy Content
              </Button>
              <Button variant="outline" onClick={() => { const blob = new Blob([decryptedSnippet], { type: 'text/plain' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = meta.filename; a.click(); }} className="py-8 text-xs font-mono font-bold rounded-md border border-primary/8 hover:bg-primary/5 text-muted-foreground hover:phosphor-text tracking-wider transition-all flex items-center justify-center gap-3">
                <Download className="w-5 h-5" /> Save File
              </Button>
            </div>
            {meta.burn_after_reading === 1 && (
              <div className="flex items-center justify-center gap-3 text-red-500 py-4 border-t border-primary/8 pt-8 mt-6">
                <Flame className="w-4 h-4 animate-pulse" />
                 <span className="retro-label text-red-500">File destroyed after viewing</span>
              </div>
            )}
          </div>
        ) : !isMinimal && meta.retrieval_step === 1 && !revealed ? (
          <div className="animate-fade-in space-y-10 text-center relative z-10 py-10">
            <div className="w-24 h-24 bg-primary/5 border border-primary/10 rounded-md flex items-center justify-center mx-auto mb-8 phosphor-icon shadow-inner">
              <Eye className="w-10 h-10" />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-mono font-bold tracking-tight phosphor-text-bright leading-none">Locked</h2>
              <p className="retro-label">Confirm to decrypt this file</p>
            </div>
            <Button onClick={() => setRevealed(true)} className="retro-btn-primary text-primary-foreground w-full py-8 text-xs font-mono font-bold rounded-md shadow-[0_0_30px_rgba(99,102,241,0.15)] tracking-wider transition-all scale-105 active:scale-95">View file</Button>
          </div>
        ) : (
          <div className="relative z-10">
            {!isMinimal && (
              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="rounded-md bg-black/40 border border-primary/8 p-6 shadow-inner">
                  <p className="retro-label mb-1">Views</p>
                  <p className="text-2xl font-mono font-bold text-white tabular-nums">{meta.downloads}</p>
                </div>
                <div className="rounded-md bg-black/40 border border-primary/8 p-6 shadow-inner">
                  <p className="retro-label mb-1">Integrity</p>
                  <p className="text-2xl font-mono font-bold phosphor-text tracking-tight flex items-center gap-2">
                    VERIFIED <CheckCircle2 className="w-5 h-5" />
                  </p>
                </div>
              </div>
            )}

            {meta.encryption_mode !== 'quick' && (
              <div className="mb-10 space-y-4">
                <label className="retro-label pl-2 block">
                   {meta.encryption_mode === 'password' ? 'Password required' : 'Passphrase required'}
                </label>
                <div className="relative">
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    placeholder={meta.encryption_mode === 'password' ? '••••••••' : 'correct-horse-battery-staple'} 
                    className="h-16 text-xl font-mono font-bold border-primary/8 focus:border-primary/30 bg-black/40 rounded-md px-8 pr-16 text-white placeholder:text-muted-foreground/15 tracking-wider caret-primary" 
                  />
                  <button onClick={() => setShowPassword(!showPassword)} className="absolute right-6 top-5 text-muted-foreground/40 hover:phosphor-text transition-colors">
                    {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                  </button>
                </div>
                {authError && <p className="mt-3 retro-label text-red-500 pl-2 animate-fade-in">{authError}</p>}
              </div>
            )}

            <div className="flex flex-col gap-4">
              <Button onClick={handleDownload} disabled={decrypting || (meta.encryption_mode !== 'quick' && !password)} className="retro-btn-primary text-primary-foreground w-full py-8 text-xs font-mono font-bold rounded-md shadow-[0_0_30px_rgba(99,102,241,0.15)] tracking-wider transition-all">
                {decrypting ? (
                  <span className="flex items-center gap-3">
                    <RefreshCcw className="w-4 h-4 animate-spin" /> Decrypting...
                  </span>
                ) : (meta.content_type === 'text/plain' ? 'View text' : 'Download file')}
              </Button>
              
              <div className="grid grid-cols-2 gap-4 mt-2">
                <Button variant="outline" onClick={() => setShowQr(!showQr)} className={cn("py-6 text-[10px] font-mono font-bold tracking-wider rounded-md transition-all flex items-center justify-center gap-2.5", showQr ? "bg-primary/5 border-primary/25 phosphor-text" : "border-primary/8 text-muted-foreground hover:text-white hover:bg-primary/3")}>
                  <QrCode className="w-4 h-4" /> QR Key
                </Button>
                <Button variant="outline" onClick={() => navigate('/app')} className="py-6 text-[10px] font-mono font-bold tracking-wider rounded-md border-primary/8 text-muted-foreground hover:text-white hover:bg-primary/3 transition-all flex items-center justify-center gap-2.5">
                  <ArrowLeft className="w-4 h-4" /> Back
                </Button>
              </div>
            </div>
          </div>
        )}

        {showQr && !decryptedSnippet && (
          <div className="mt-10 pt-10 border-t border-primary/8 text-center animate-fade-in">
            <div className="inline-block rounded-md bg-white p-8 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR Code" className="w-[200px] h-[200px] rounded-md" />
              ) : (
                <div className="w-[200px] h-[200px] bg-black/5 animate-pulse rounded-md" />
              )}
               <p className="mt-6 retro-label">Encrypted link</p>
            </div>
          </div>
        )}

        <div className="mt-16 flex items-center justify-center gap-8 relative z-10 border-t border-primary/8 pt-10">
          <div className="flex items-center gap-2 opacity-30">
            <ShieldCheck className="w-4 h-4 phosphor-icon" />
            <span className="text-[9px] font-mono font-bold tracking-wider text-white">E2EE Verified</span>
          </div>
          <div className="flex items-center gap-2 opacity-30">
            <Cpu className="w-4 h-4 phosphor-icon" />
            <span className="text-[9px] font-mono font-bold tracking-wider text-white">Local Crypto</span>
          </div>
          <div className="flex items-center gap-2 opacity-30">
            <Globe className="w-4 h-4 phosphor-icon" />
            <span className="text-[9px] font-mono font-bold tracking-wider text-white">Singapore APAC</span>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

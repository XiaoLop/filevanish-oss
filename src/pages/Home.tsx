import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Lock, ShieldCheck, Mail, ArrowRight, Terminal } from 'lucide-react';
import { cn } from '@/lib/utils';

import DashboardShell from '../components/DashboardShell';
import ErrorDisplay from '../components/ErrorDisplay';
import FAQ from '../components/FAQ';
import UpgradeModal from '../components/UpgradeModal';
import { IdleStage, EncryptingStage, OptionsStage, UploadingStage, SuccessStage, RequestSuccessStage, ManageRequestStage } from '../components/stages';
import { useUpload, UploadResult } from '../hooks/useUpload';
import { useHistory } from '../hooks/useHistory';
import { useAuth } from '../contexts/AuthContext';
import { EncryptionMode, EncryptedFile } from '../lib/encryption';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import { generatePassphrase, generatePassword } from '../lib/passphrase';
import { ERROR_MESSAGES, MAX_FILE_SIZE } from '../lib/constants';
import { TIERS } from '../lib/tiers';

function fmtBytes(n: number): string {
  if (!Number.isFinite(n)) return '-';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0; let x = n;
  while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; }
  return `${x.toFixed(i === 0 ? 0 : 1)} ${u[i]}`;
}

type Stage = 'idle' | 'encrypting' | 'options' | 'uploading' | 'success' | 'error' | 'request-success' | 'manage-request';
type InputMode = 'file' | 'snippet' | 'request' | 'qr';

interface RequestMeta {
  id: string;
  slug: string;
  max_size_bytes?: number;
  allowed_types?: string;
  expires_at?: number;
  password_hash?: string;
  title?: string;
  requester_name?: string;
  uploads: any[];
}

const stageAnimation = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [inputMode, setInputMode] = useState<InputMode>('file');
  const [snippet, setSnippet] = useState('');
  const [requestLink, setRequestLink] = useState<string | null>(null);
  const [requestConfig, setRequestConfig] = useState({
    max_size: '2147483648',
    expires: '604800000',
    password: '',
    title: '',
    requester_name: '',
  });
  const [showRequestPassword, setShowRequestPassword] = useState(false);
  const [encryptedFile, setEncryptedFile] = useState<EncryptedFile | null>(null);
  const [stage, setStage] = useState<Stage>('idle');
  const [encryptProgress, setEncryptProgress] = useState(0);
  const [mode, setMode] = useState<EncryptionMode>('quick');
  const [password, setPassword] = useState('');
  const [generatedPassphrase, setGeneratedPassphrase] = useState('');
  const [expiresAt, setExpiresAt] = useState('604800000');
  const [maxDownloads, setMaxDownloads] = useState('5');
  const [burnAfterReading, setBurnAfterReading] = useState(false);
  const [retrievalStep, setRetrievalStep] = useState(true);
  const [pushName, setPushName] = useState('');
  const [slug, setSlug] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [logs, setLogs] = useState<{msg: string, type: 'info' | 'success' | 'error'}[]>([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [requestDetails, setRequestDetails] = useState<RequestMeta | null>(null);
  const [upgradeModal, setUpgradeModal] = useState<{ open: boolean; feature: string }>({ open: false, feature: '' });
  const { isPro, user, loading, sendMagicLink } = useAuth();
  const [authEmail, setAuthEmail] = useState('');
  const [authSent, setAuthSent] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);

  useEffect(() => {
    const onShowAuth = () => setShowAuthForm(true);
    window.addEventListener('show-auth', onShowAuth);
    return () => window.removeEventListener('show-auth', onShowAuth);
  }, []);

  useEffect(() => {
    if (searchParams.get('auth') === 'true' && !user) {
      setShowAuthForm(true);
    }
  }, [searchParams, user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim()) return;
    setAuthSubmitting(true);
    setAuthError('');
    const result = await sendMagicLink(authEmail);
    setAuthSubmitting(false);
    if (result.ok) {
      setAuthSent(true);
    } else {
      setAuthError(result.message || 'Something went wrong. Please try again.');
    }
  };

  useEffect(() => {
    const requestSlug = searchParams.get('request');
    if (requestSlug) {
      fetchRequestDetails(requestSlug);
    }
  }, [searchParams]);

  const fetchRequestDetails = async (slug: string) => {
    setStage('manage-request');
    addLog(`Establishing secure channel...`, 'info');
    try {
      const res = await fetch(`/api/requests/${slug}`);
      const data = await res.json() as any;
      if (data.ok) {
        setRequestDetails(data.request);
        addLog(`Channel synced.`, 'success');
      } else {
        setError(data.error);
        setStage('error');
        addLog(`Channel failed.`, 'error');
      }
    } catch (e) {
      setError('Connection disrupted.');
      setStage('error');
      addLog(`Sync error.`, 'error');
    }
  };

  const addLog = (msg: string, type: 'info' | 'success' | 'error' = 'info') => {
    setLogs(prev => [...prev.slice(-8), { msg, type }]);
  };

  const { encrypt, upload, progress } = useUpload();
  const { addToHistory } = useHistory();

  const handleCopy = async (text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard");
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      toast.success("Copied to clipboard");
    }
  };

  const handleFileSelect = async (selectedFile: File) => {
    if (selectedFile.size > MAX_FILE_SIZE) {
      setError(ERROR_MESSAGES.FILE_TOO_LARGE('2 GB'));
      setStage('error');
      return;
    }
    const tierConfig = isPro ? TIERS.pro : TIERS.free;
    if (selectedFile.size > tierConfig.maxSizeBytes) {
      setUpgradeModal({ open: true, feature: `Files larger than ${tierConfig.maxSizeDisplay}` });
      return;
    }
    setFile(selectedFile);
    await startEncryption();
  };

  const handleSnippetSubmit = async () => {
    if (!snippet.trim()) return;
    const blob = new Blob([snippet], { type: 'text/plain' });
    const snippetFile = new window.File([blob], 'snippet.txt', { type: 'text/plain' });
    const tierConfig = isPro ? TIERS.pro : TIERS.free;
    if (snippetFile.size > tierConfig.maxSizeBytes) {
      setUpgradeModal({ open: true, feature: `Files larger than ${tierConfig.maxSizeDisplay}` });
      return;
    }
    setFile(snippetFile);
    await startEncryption();
  };

  const handleRequestSubmit = async () => {
    if (!isPro) {
      setUpgradeModal({ open: true, feature: 'File Requests' });
      return;
    }
     addLog("Creating request...", "info");
    try {
      let password_hash: string | null = null;
      if (requestConfig.password && requestConfig.password.trim() !== "") {
        const pwHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(requestConfig.password));
        password_hash = btoa(String.fromCharCode(...new Uint8Array(pwHashBuffer)));
      }

      const res = await fetch('/api/requests/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          max_size_bytes: Number(requestConfig.max_size),
          expires_at: Date.now() + Number(requestConfig.expires),
          password_hash,
          title: requestConfig.title,
          requester_name: requestConfig.requester_name
        })
      });

      const data = await res.json() as any;

      if (data.ok) {
        const link = `${window.location.origin}/r/${data.slug}`;
        setRequestLink(link);
        setStage('request-success');
        addLog("Request link ready.", "success");

        addToHistory({
          id: data.id,
          filename: requestConfig.title || `Transfer Request`,
          url: link,
          passphrase: requestConfig.password,
          timestamp: Date.now(),
          expiresAt: Date.now() + Number(requestConfig.expires),
          deleteToken: data.deleteToken,
          type: 'request'
        });
      } else {
        throw new Error(data.error || "Request failed");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Request failed");
      addLog("Request error.", "error");
    }
  };

  const startEncryption = async () => {
    setError(null);
    setStage('encrypting');
    setEncryptProgress(5);
    addLog("Initializing encryption...", "info");

    const lockedSlug = Math.random().toString(36).substring(2, 10);
    setSlug(lockedSlug);
    setGeneratedPassphrase(generatePassphrase(4));

    try {
      const encrypted = await encrypt((stageText, percent) => {
        addLog(stageText, "info");
        setEncryptProgress(percent);
      });

      setEncryptProgress(100);
      setEncryptedFile(encrypted);
      addLog("Sealed. Zero-Knowledge active.", "success");
      setTimeout(() => setStage('options'), 800);
    } catch (e) {
      setError('Encryption session interrupted.');
      setStage('error');
      addLog("Sealing failed.", "error");
    }
  };

  const handleUpload = async () => {
    if (!file || !encryptedFile) return;
    const tierConfig = isPro ? TIERS.pro : TIERS.free;
    if (file.size > tierConfig.maxSizeBytes) {
      setUpgradeModal({ open: true, feature: `Files larger than ${tierConfig.maxSizeDisplay}` });
      return;
    }
    if (mode !== 'quick' && !isPro) {
      setUpgradeModal({ open: true, feature: `${mode === 'password' ? 'Password' : 'Passphrase'} encryption` });
      return;
    }
    if (burnAfterReading && !isPro) {
      setUpgradeModal({ open: true, feature: 'Burn After Reading' });
      return;
    }
    setStage('uploading');
    setError(null);
    addLog("Initiating encrypted transfer...", "info");
    try {
      const res = await upload(file, encryptedFile, {
        mode,
        password: mode === 'password' ? password : (mode === 'generated' ? generatedPassphrase : undefined),
        region: 'apac-singapore',
        expiresAt: expiresAt ? Date.now() + Number(expiresAt) : undefined,
        maxDownloads: Number(maxDownloads) || 0,
        burnAfterReading,
        retrievalStep,
        slug: slug,
      });

      if (res.ok) {
        setUploadResult(res);
        setStage('success');
        addLog("Stored. Only your key can reveal the contents.", "success");

        addToHistory({
          id: res.id || Math.random().toString(),
          filename: pushName || file.name,
          url: res.share_url + (res.raw_key ? '#' + res.raw_key : ''),
          passphrase: mode === 'generated' ? generatedPassphrase : (mode === 'password' ? 'Password Protected' : undefined),
          timestamp: Date.now(),
          expiresAt: expiresAt ? Date.now() + Number(expiresAt) : undefined,
          deleteToken: res.deleteToken,
          type: inputMode === 'qr' ? 'qr' : 'share'
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Transmission failure');
      setStage('error');
      addLog("Sync failed.", "error");
    }
  };

  const handleReset = () => {
    setFile(null); setEncryptedFile(null); setStage('idle'); setEncryptProgress(0); setError(null); setSnippet('');
    setUploadResult(null);
    addLog("Session cleared.", "info");
  };

  const stageTitle = stage === 'idle' ? "Share files securely" :
    stage === 'options' ? "Share settings" :
    stage === 'manage-request' ? "Manage request" :
    stage === 'encrypting' ? "Encrypting..." : "Uploading...";

  const stageSubtitle = stage === 'idle'
    ? "Private. Zero-knowledge architecture."
    : stage === 'manage-request' ? "Review files sent to your request link."
    : "End-to-end encrypted";

  return (
    <DashboardShell>
      {loading ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-full max-w-2xl space-y-8 px-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 animate-pulse mx-auto border border-primary/15" />
            <div className="h-8 w-48 bg-primary/5 rounded-md mx-auto animate-pulse" />
            <div className="h-4 w-64 bg-primary/3 rounded-md mx-auto animate-pulse" />
            <div className="h-40 bg-primary/3 rounded-md animate-pulse" />
          </div>
        </div>
      ) : showAuthForm && !user ? (
        <div className="flex items-center justify-center min-h-[60vh] px-6">
          <div className="w-full max-w-sm text-center">
            {authSent ? (
              <>
                <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/15 flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-6 h-6 phosphor-icon" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight phosphor-text-bright">Check your email</h1>
                <p className="mt-2 text-sm text-muted-foreground">We sent a sign-in link to <span className="phosphor-text font-medium">{authEmail}</span></p>
                <button onClick={() => { setAuthSent(false); setAuthEmail(''); }} className="mt-6 text-sm font-mono phosphor-text hover:underline">Use a different email</button>
              </>
            ) : (
              <>
                <div className="text-center mb-8">
                  <div className="w-16 h-16 rounded-full bg-primary/5 border border-primary/15 flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-8 h-8 phosphor-icon" />
                  </div>
                  <h1 className="text-2xl font-mono font-medium tracking-tight phosphor-text-bright">Sign in</h1>
                  <p className="mt-2 retro-label">We'll email you a sign-in link — no password needed</p>
                </div>
                {searchParams.get('error') === 'expired' && (
                  <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-mono">That link has expired. Please request a new one.</div>
                )}
                {searchParams.get('error') === 'invalid' && (
                  <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-mono">That link is invalid. Please request a new one.</div>
                )}
                {searchParams.get('error') === 'google_denied' && (
                  <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-mono">Google sign-in was cancelled.</div>
                )}
                {searchParams.get('error') === 'google_auth_failed' && (
                  <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-mono">Google sign-in failed. Please try again.</div>
                )}
                {searchParams.get('error') === 'google_email_not_verified' && (
                  <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-mono">Your Google email is not verified.</div>
                )}
                {searchParams.get('error') === 'google_not_configured' && (
                  <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-mono">Google sign-in is not available yet.</div>
                )}
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full h-11 px-4 rounded-md border border-primary/12 bg-black/40 text-foreground text-sm font-mono placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 caret-primary"
                  />
                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full flex items-center justify-center gap-2 h-11 rounded-md retro-btn-primary text-primary-foreground font-medium disabled:opacity-50"
                  >
                    {authSubmitting ? 'Sending...' : <>Continue with email <ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
                <div className="flex items-center gap-4 my-4">
                  <div className="flex-1 h-px bg-primary/10" />
                  <span className="text-[10px] font-mono text-muted-foreground/40 tracking-wider">OR</span>
                  <div className="flex-1 h-px bg-primary/10" />
                </div>
                <GoogleSignInButton />
                {authError && <p className="mt-4 text-sm text-destructive text-center font-mono">{authError}</p>}
                <button onClick={() => setShowAuthForm(false)} className="mt-4 text-sm font-mono text-muted-foreground hover:phosphor-text">Cancel</button>
              </>
            )}
          </div>
        </div>
      ) : (
      <div className="max-w-6xl mx-auto space-y-16 h-full flex flex-col pb-20">

        <div className="space-y-6 animate-fade-in text-center max-w-3xl mx-auto pt-4">
          {stage === 'idle' && (
            <div className="relative mb-12 mx-auto w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/8 rounded-full blur-3xl" />
              <div className="relative w-full h-full crt-panel rounded-full flex items-center justify-center border-primary/20">
                <Lock className="w-10 h-10 phosphor-icon transition-transform duration-1000 hover:scale-110" strokeWidth={1.2} />
              </div>
            </div>
          )}

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-mono font-bold tracking-tight text-white/90 leading-tight px-4">
            {stageTitle}
          </h1>
          <p className="retro-label px-6">
            {stageSubtitle}
          </p>
        </div>

        <div className="flex flex-col items-center px-4 sm:px-0">
          <div className={cn("w-full transition-all duration-1000 ease-in-out", stage === 'idle' ? "max-w-5xl" : "max-w-2xl")}>

            <AnimatePresence mode="wait">
              {stage === 'idle' && (
                <motion.div key="idle" {...stageAnimation}>
                  <IdleStage
                    inputMode={inputMode}
                    setInputMode={setInputMode}
                    onFileSelect={handleFileSelect}
                    snippet={snippet}
                    setSnippet={setSnippet}
                    handleSnippetSubmit={handleSnippetSubmit}
                    requestConfig={requestConfig}
                    setRequestConfig={setRequestConfig}
                    handleRequestSubmit={handleRequestSubmit}
                    showRequestPassword={showRequestPassword}
                    setShowRequestPassword={setShowRequestPassword}
                    handleCopy={handleCopy}
                    generatePassword={generatePassword}
                    isPro={isPro}
                    onUpgrade={(feature) => setUpgradeModal({ open: true, feature })}
                  />
                </motion.div>
              )}

              {stage === 'encrypting' && file && (
                <motion.div key="encrypting" {...stageAnimation}>
                  <EncryptingStage
                    filename={file.name}
                    size={fmtBytes(file.size)}
                    progress={Math.min(100, Math.round(encryptProgress))}
                  />
                </motion.div>
              )}

              {stage === 'error' && (
                <motion.div key="error" {...stageAnimation}>
                  <div className="flex items-center justify-center h-[300px]">
                    <ErrorDisplay title="Session Terminated" message={error || 'An unexpected disruption occurred'} onRetry={() => setStage('idle')} onChooseDifferent={handleReset} />
                  </div>
                </motion.div>
              )}

              {stage === 'request-success' && requestLink && (
                <motion.div key="request-success" {...stageAnimation}>
                  <RequestSuccessStage
                    requestLink={requestLink}
                    handleCopy={handleCopy}
                    handleReset={handleReset}
                    navigate={navigate}
                  />
                </motion.div>
              )}

              {stage === 'manage-request' && requestDetails && (
                <motion.div key="manage-request" {...stageAnimation}>
                  <ManageRequestStage
                    requestDetails={requestDetails}
                    navigate={navigate}
                    fmtBytes={fmtBytes}
                  />
                </motion.div>
              )}

              {stage === 'options' && file && (
                <motion.div key="options" {...stageAnimation}>
                  <OptionsStage
                    file={file}
                    inputMode={inputMode}
                    pushName={pushName}
                    setPushName={setPushName}
                    mode={mode}
                    setMode={setMode}
                    password={password}
                    setPassword={setPassword}
                    generatedPassphrase={generatedPassphrase}
                    expiresAt={expiresAt}
                    setExpiresAt={setExpiresAt}
                    maxDownloads={maxDownloads}
                    setMaxDownloads={setMaxDownloads}
                    burnAfterReading={burnAfterReading}
                    setBurnAfterReading={setBurnAfterReading}
                    retrievalStep={retrievalStep}
                    setRetrievalStep={setRetrievalStep}
                    handleUpload={handleUpload}
                    handleReset={handleReset}
                    generatePassword={generatePassword}
                    fmtBytes={fmtBytes}
                    isPro={isPro}
                    onUpgrade={(feature) => setUpgradeModal({ open: true, feature })}
                  />
                </motion.div>
              )}

              {stage === 'uploading' && file && (
                <motion.div key="uploading" {...stageAnimation}>
                  <UploadingStage
                    progress={progress}
                    fileSize={fmtBytes(file.size)}
                  />
                </motion.div>
              )}

              {stage === 'success' && uploadResult && (
                <motion.div key="success" {...stageAnimation}>
                  <SuccessStage
                    uploadResult={uploadResult}
                    handleCopy={handleCopy}
                    handleReset={handleReset}
                    navigate={navigate}
                  />
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {stage !== 'idle' && (
            <div className="w-full max-w-2xl mt-16 animate-fade-in mx-auto">
              <div className="crt-panel rounded-md border border-primary/15 shadow-2xl overflow-hidden flex flex-col h-56">
                <div className="terminal-header shrink-0">
                  <div className="terminal-dot terminal-dot-red" />
                  <div className="terminal-dot terminal-dot-yellow" />
                  <div className="terminal-dot terminal-dot-green" />
                  <span className="text-[10px] font-mono font-medium text-muted-foreground/50 tracking-wider ml-3">Privacy Audit Stream</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground/20 ml-auto" />
                </div>
                <div className="p-6 space-y-2.5 flex-1 overflow-y-auto no-scrollbar text-left bg-black/20">
                  {logs.map((log, i) => (
                    <div key={i} className="flex gap-4 items-start animate-fade-in border-l border-primary/15 pl-4 ml-1">
                      <span className="text-muted-foreground/25 font-mono text-[10px] mt-0.5 tracking-wider shrink-0">{new Date().toLocaleTimeString([], {hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span>
                      <p className={`font-mono text-[11px] leading-relaxed break-words ${
                        log.type === 'success' ? 'phosphor-text font-semibold' :
                        log.type === 'error' ? 'text-destructive/80 font-semibold' : 'text-muted-foreground/50 font-medium'
                      }`}>
                        <span className="opacity-20 mr-2">&gt;</span>{log.msg}
                      </p>
                    </div>
                  ))}
                  {logs.length > 0 && <span className="terminal-cursor" />}
                </div>
                <div className="terminal-header">
                  <Lock className="w-3 h-3 phosphor-icon opacity-40" />
                  <span className="text-[9px] font-mono font-medium text-muted-foreground/30 tracking-wider">AES-256-GCM / SHA-512</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {stage === 'idle' && (
          <div className="pt-20 mt-20 border-t border-primary/10 section-divider pb-20 text-left max-w-5xl mx-auto w-full relative">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />
            <h2 className="retro-label mb-12 text-center sm:text-left px-4">System Intelligence & Security Protocols</h2>
            <FAQ />
          </div>
        )}
      </div>
      )}
      <UpgradeModal feature={upgradeModal.feature} open={upgradeModal.open} onClose={() => setUpgradeModal({ open: false, feature: '' })} onSignIn={() => { setUpgradeModal({ open: false, feature: '' }); setShowAuthForm(true); }} />
    </DashboardShell>
  );
}

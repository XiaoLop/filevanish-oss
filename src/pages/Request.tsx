import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  ShieldCheck, 
  Upload, 
  CheckCircle2,
  Trash2,
  UserPlus,
  Lock,
  Globe,
  Cpu
} from 'lucide-react';

import DashboardShell from '../components/DashboardShell';
import DropZone from '../components/DropZone';
import EncryptionProgress from '../components/EncryptionProgress';
import { useUpload } from '../hooks/useUpload';
import { MAX_FILE_SIZE } from '../lib/constants';
import { cn } from '@/lib/utils';

function fmtBytes(n: number): string {
  if (!Number.isFinite(n)) return '-';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0; let x = n;
  while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; }
  return `${x.toFixed(i === 0 ? 0 : 1)} ${u[i]}`;
}

type Stage = 'idle' | 'encrypting' | 'uploading' | 'success' | 'error';

interface RequestMeta {
  id: string;
  slug: string;
  title: string;
  requester_name: string;
  max_size_bytes?: number;
  password_hash?: string;
  expires_at?: number;
}

export default function Request() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [requestMeta, setRequestMeta] = useState<RequestMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [isPasswordCorrect, setIsPasswordCorrect] = useState(false);
  const [stage, setStage] = useState<Stage>('idle');
  const [error, setError] = useState<string | null>(null);
  
  const { encrypt, upload, uploading, progress } = useUpload();

  useEffect(() => {
    if (slug) fetchRequestMeta(slug);
  }, [slug]);

  // Real-time password verification
  useEffect(() => {
    const verifyPassword = async () => {
      if (!requestMeta?.password_hash) {
        setIsPasswordCorrect(true);
        return;
      }
      
      if (!password) {
        setIsPasswordCorrect(false);
        return;
      }

      try {
        const pwHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
        const currentHash = btoa(String.fromCharCode(...new Uint8Array(pwHashBuffer)));
        setIsPasswordCorrect(currentHash === requestMeta.password_hash);
      } catch (e) {
        setIsPasswordCorrect(false);
      }
    };

    verifyPassword();
  }, [password, requestMeta]);

  const fetchRequestMeta = async (id: string) => {
    try {
      const res = await fetch(`/api/requests/${id}`);
      const data = await res.json() as any;
      if (data.ok) {
        setRequestMeta(data.request);
      } else {
        setError(data.error);
        setStage('error');
      }
    } catch (e) {
      setError('Failed to load request link.');
      setStage('error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (selectedFile: File) => {
    const maxSize = requestMeta?.max_size_bytes || MAX_FILE_SIZE;
    if (selectedFile.size > maxSize) {
      setError(`File is too large for this request. Max size is ${fmtBytes(maxSize)}.`);
      setStage('error');
      return;
    }
    setFile(selectedFile);
    await startProcess(selectedFile);
  };

  const startProcess = async (targetFile: File) => {
    setStage('encrypting');

    try {
      const encrypted = await encrypt();
      
      const isPasswordProtected = requestMeta?.password_hash && requestMeta.password_hash !== "";
      
      const res = await upload(targetFile, encrypted, {
        mode: isPasswordProtected ? 'password' : 'quick',
        password: isPasswordProtected ? password : undefined,
        region: 'apac-singapore',
        burnAfterReading: false,
        retrievalStep: false,
        requestId: requestMeta?.id,
      });

      if (res.ok) {
        setStage('success');
        toast.success("File uploaded and encrypted successfully");
      } else {
        setError(res.error || 'Upload failed');
        setStage('error');
      }
    } catch (e) {
      setError('Encryption or upload failed.');
      setStage('error');
    }
  };

  if (loading) {
    return (
      <DashboardShell>
        <div className="text-center py-32 space-y-8 animate-pulse">
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-ping opacity-20" />
            <Upload className="w-12 h-12 text-indigo-500" />
          </div>
          <p className="text-[11px] font-black tracking-[0.4em] text-zinc-500">Connecting to Inbound Channel...</p>
        </div>
      </DashboardShell>
    );
  }

  if (stage === 'error' || !requestMeta) {
    return (
      <DashboardShell>
        <div className="bg-zinc-900/50 rounded-[3rem] p-16 text-center border border-white/5 shadow-2xl max-w-2xl mx-auto backdrop-blur-xl">
          <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-10 text-red-500 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)]">
            <Trash2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black tracking-tight mb-4 text-white leading-none">Access Denied</h2>
          <p className="text-zinc-500 font-bold tracking-tight mb-12 text-sm max-w-sm mx-auto">
            {error || "This inbound request link is invalid, expired, or has reached its capacity."}
          </p>
          <Button onClick={() => navigate('/')} className="bg-white text-black hover:bg-zinc-200 w-full py-8 text-xs font-black rounded-2xl shadow-xl tracking-widest transition-all">Back to Dashboard</Button>
        </div>
      </DashboardShell>
    );
  }

  if (stage === 'encrypting' || stage === 'uploading' || uploading) {
    return (
      <DashboardShell>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <EncryptionProgress 
            filename={file?.name || 'Preparing payload...'} 
            size={fmtBytes(file?.size || 0)} 
            progress={progress} 
          />
        </div>
      </DashboardShell>
    );
  }

  if (stage === 'success') {
    return (
      <DashboardShell>
        <div className="bg-zinc-900/50 rounded-[3rem] p-16 text-center border border-white/5 shadow-2xl max-w-2xl mx-auto backdrop-blur-xl">
          <div className="w-24 h-24 bg-indigo-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 text-indigo-500 border border-indigo-500/20 shadow-[0_0_40px_rgba(99,102,241,0.2)]">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-4xl font-black tracking-tight mb-4 text-white leading-none">Handover Complete</h2>
          <p className="text-zinc-500 font-bold tracking-tight mb-12 text-sm max-w-sm mx-auto">
            Your file has been encrypted and pushed to <span className="text-white">{requestMeta.requester_name}</span>. It is now cryptographically isolated.
          </p>
          <Button onClick={() => window.location.reload()} className="bg-indigo-500 text-black hover:bg-indigo-400 w-full py-8 text-xs font-black rounded-2xl shadow-xl tracking-widest transition-all">Send Another</Button>
        </div>
      </DashboardShell>
    );
  }

  const isPasswordProtected = requestMeta.password_hash && requestMeta.password_hash !== "";

  return (
    <DashboardShell>
      <div className="max-w-4xl mx-auto space-y-12 animate-fade-in text-left">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/5 border border-indigo-500/10 rounded-full">
              <UserPlus className="w-3.5 h-3.5 text-indigo-500" />
              <span className="text-[10px] font-black tracking-[0.2em] text-indigo-500">Inbound Handover</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-none truncate max-w-xl">
              {requestMeta.title}
            </h1>
            <p className="text-[11px] text-zinc-500 font-black tracking-[0.4em]">
              REQUESTED BY <span className="text-white">{requestMeta.requester_name}</span>
            </p>
          </div>
          
          <div className="hidden md:flex flex-col items-end gap-2">
            <span className="text-[9px] font-black text-zinc-600 tracking-widest">Channel Limit</span>
            <span className="text-[11px] font-black text-zinc-400 tracking-widest bg-zinc-900 px-3 py-1 rounded-lg border border-zinc-800">{fmtBytes(requestMeta.max_size_bytes || 0)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10">
          {isPasswordProtected && (
            <div className="bg-zinc-900/50 rounded-[2.5rem] p-10 border border-white/5 shadow-2xl space-y-6 backdrop-blur-xl">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={cn("p-2 rounded-lg transition-colors", isPasswordCorrect ? "bg-indigo-500/20 text-indigo-500" : "bg-zinc-800 text-zinc-500")}>
                    <Lock className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-black text-white tracking-widest">
                    {isPasswordCorrect ? "Channel Decrypted" : "Channel Access Password Required"}
                  </h3>
                </div>
                <div className="relative">
                  <Input 
                    type="password" 
                    placeholder="Enter access code..." 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(
                      "h-16 border-zinc-800 bg-black focus:border-indigo-500/50 rounded-2xl text-lg px-8 font-black text-white placeholder:text-zinc-800 tracking-widest transition-all",
                      isPasswordCorrect && "border-indigo-500/30 text-indigo-500"
                    )}
                  />
                  {isPasswordCorrect && (
                    <div className="absolute right-6 top-5">
                      <CheckCircle2 className="w-6 h-6 text-indigo-500 animate-in zoom-in duration-300" />
                    </div>
                  )}
                </div>
                <p className="text-[9px] font-black text-zinc-600 tracking-[0.2em] pl-2">
                  {isPasswordCorrect ? "Handover buffer unlocked." : "This channel is cryptographically locked by the requester."}
                </p>
              </div>
            </div>
          )}

          <div className={cn("transition-all duration-700", isPasswordCorrect ? "opacity-100" : "opacity-10 pointer-events-none blur-sm grayscale scale-[0.98]")}>
            <DropZone onFileSelect={handleFileSelect} disabled={!isPasswordCorrect}>
              <div className="rounded-[3rem] p-16 group text-center border-2 border-dashed border-zinc-800 bg-zinc-900/30 hover:bg-zinc-900/50 hover:border-indigo-500/50 transition-all duration-700 cursor-pointer relative overflow-hidden backdrop-blur-sm shadow-2xl">
                <div className="absolute inset-0 pointer-events-none opacity-10 group-hover:opacity-20 transition-opacity grid-lines" />
                <div className="relative mb-10 mx-auto w-28 h-28 flex items-center justify-center transition-transform duration-700 group-hover:scale-110">
                  <div className="absolute inset-0 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors" />
                  <div className="absolute inset-0 border border-indigo-500/10 rounded-full" />
                  <div className="relative z-10 text-indigo-500">
                    <Upload className="w-12 h-12" strokeWidth={1} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-white mb-3">Drop Secure Package</h3>
                <p className="text-zinc-500 font-bold text-[10px] tracking-[0.2em]">Zero-Knowledge Inbound Channel Active</p>
              </div>
            </DropZone>
          </div>
        </div>

        {/* Security Manifest footer for this page */}
        <div className="pt-12 border-t border-zinc-900 flex flex-wrap justify-center gap-10 opacity-30">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
            <span className="text-[9px] font-black tracking-[0.3em] text-white">E2EE Handover</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-indigo-500" />
            <span className="text-[9px] font-black tracking-[0.3em] text-white">Browser Crypto</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-indigo-500" />
            <span className="text-[9px] font-black tracking-[0.3em] text-white">Singapore Node</span>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

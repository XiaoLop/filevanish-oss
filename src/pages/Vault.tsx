import { useHistory, HandoverHistory } from '@/hooks/useHistory';
import DashboardShell from '@/components/DashboardShell';
import { Button } from '@/components/ui/button';
import { 
  Trash2, 
  FileText, 
  Copy, 
  ExternalLink, 
  ShieldCheck,
  QrCode,
  UserPlus,
  Activity,
  RefreshCcw,
  Lock,
  Mail,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import GoogleSignInButton from '@/components/GoogleSignInButton';

interface LiveStats {
  active: boolean;
  downloads?: number;
  max_downloads?: number;
  expires_at?: number;
  burn_after_reading?: boolean;
  view_logs?: number[];
  uploads?: any[];
}

function fmtBytes(n: number): string {
  if (!Number.isFinite(n)) return '-';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0; let x = n;
  while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; }
  return `${x.toFixed(i === 0 ? 0 : 1)} ${u[i]}`;
}

export default function Vault() {
  const { history, removeFromHistory, clearHistory } = useHistory();
  const { user, loading: authLoading, sendMagicLink } = useAuth();
  const [searchParams] = useSearchParams();
  const [isRevoking, setIsRevoking] = useState<string | null>(null);
  const [liveStats, setLiveStats] = useState<Record<string, LiveStats>>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authSent, setAuthSent] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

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
      setAuthError(result.message || 'Something went wrong.');
    }
  };

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedInbound, setSelectedInbound] = useState<HandoverHistory | null>(null);
  const [itemToRevoke, setItemToRevoke] = useState<HandoverHistory | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    const syncVault = async () => {
      const itemsToSync = history
        .filter(item => item.deleteToken)
        .map(item => ({ id: item.id, token: item.deleteToken }));

      if (itemsToSync.length === 0) return;

      setIsSyncing(true);
      try {
        const res = await fetch('/api/vault/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemsToSync)
        });
        const data = await res.json() as any;
        if (data.ok) {
          setLiveStats(data.stats);
        }
      } catch (e) {
        console.error("Failed to sync vault stats", e);
      } finally {
        setIsSyncing(false);
      }
    };

    syncVault();
  }, [history]);

  const handleCopy = async (text: string) => {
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

  const handleRevoke = async (item: HandoverHistory) => {
    if (!item.deleteToken) {
      const authRes = await fetch('/api/auth/me', { credentials: 'include' });
      if (!authRes.ok) {
        toast.error("Sign in to revoke files");
        return;
      }
    }

    setItemToRevoke(item);
  };

  const confirmRevoke = async () => {
    if (!itemToRevoke) return;
    const item = itemToRevoke;
    setItemToRevoke(null);
    setIsRevoking(item.id);
    try {
      let res: Response;
      if (item.deleteToken) {
        res = await fetch(`/api/meta/${item.id}?token=${item.deleteToken}`, {
          method: 'DELETE'
        });
      } else {
        res = await fetch(`/api/vault/${item.id}`, {
          method: 'DELETE',
          credentials: 'include',
        });
      }
      const data = await res.json() as any;
      if (data.ok) {
        removeFromHistory(item.id);
        toast.success(data.message || "Revoked successfully");
      } else {
        toast.error(data.error || "Revocation failed");
      }
    } catch (e) {
      toast.error("Network error during revocation");
    } finally {
      setIsRevoking(null);
    }
  };

  const formatExpiry = (expiresAt?: number) => {
    if (!expiresAt) return 'Never';
    const diff = expiresAt - Date.now();
    if (diff <= 0) return 'Expired';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return days > 0 ? `${days}d remaining` : `${hours}h remaining`;
  };

  return (
    <DashboardShell>
      {authLoading ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      ) : !user && history.length === 0 ? (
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
                <div className="w-16 h-16 rounded-full bg-primary/5 border border-primary/15 flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-8 h-8 phosphor-icon" />
                </div>
                <h1 className="text-2xl font-mono font-medium tracking-tight phosphor-text-bright">Sign in to view your files</h1>
                <p className="mt-2 retro-label">Your files are synced when you're signed in</p>
                {searchParams.get('error')?.startsWith('google_') && (
                  <div className="mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center font-mono">
                    {searchParams.get('error') === 'google_denied' ? 'Google sign-in was cancelled.' : searchParams.get('error') === 'google_auth_failed' ? 'Google sign-in failed. Please try again.' : searchParams.get('error') === 'google_email_not_verified' ? 'Your Google email is not verified.' : 'Google sign-in is not available yet.'}
                  </div>
                )}
                <form onSubmit={handleAuthSubmit} className="space-y-4 mt-8">
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full h-11 px-4 rounded-md border border-primary/12 bg-black/40 text-foreground text-sm font-mono placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 caret-primary"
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
              </>
            )}
          </div>
        </div>
      ) : (
      <div className="max-w-6xl mx-auto space-y-10 animate-fade-in text-left">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <div className="retro-badge-green">
              <ShieldCheck className="w-3 h-3" />
              <span>Encrypted storage</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-mono font-bold tracking-tight text-white leading-none">Your Vault</h1>
            <p className="retro-label">Manage your encrypted shares</p>
          </div>
          
          <div className="flex items-center gap-3">
            {selectedIds.size > 0 && (
              <Button onClick={() => setSelectedIds(new Set())} variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10 rounded-md font-mono font-semibold text-[9px] tracking-wider px-6 h-12">
                Clear Selection ({selectedIds.size})
              </Button>
            )}
            <Button onClick={() => window.location.reload()} disabled={isSyncing} className="bg-primary/5 border border-primary/12 text-white hover:bg-primary/10 rounded-md font-mono font-semibold text-[9px] tracking-wider px-6 h-12 shadow-2xl">
              {isSyncing ? <Activity className="w-4 h-4 animate-spin mr-2" /> : <RefreshCcw className="w-4 h-4 mr-2" />}
              Refresh
            </Button>
          </div>
        </div>

        <div className="crt-panel rounded-md border border-primary/12 shadow-2xl overflow-hidden">
          <div className="terminal-header">
            <div className="terminal-dot terminal-dot-red" />
            <div className="terminal-dot terminal-dot-yellow" />
            <div className="terminal-dot terminal-dot-green" />
            <span className="text-[9px] font-mono font-medium text-muted-foreground/50 tracking-wider ml-3">Vault Index</span>
          </div>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-primary/8 bg-primary/3">
                  <th className="pl-6 sm:pl-10 py-6 text-left retro-label">Package</th>
                  <th className="hidden md:table-cell px-6 py-6 text-left retro-label">Status</th>
                  <th className="hidden sm:table-cell px-6 py-6 text-left retro-label">Load</th>
                  <th className="pr-6 sm:pr-10 py-6 text-right retro-label">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/6">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-primary/5 border border-primary/10 flex items-center justify-center">
                          <FileText className="w-8 h-8 phosphor-icon opacity-40" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-mono font-medium text-white/90 mb-1">Your Vault is empty</p>
                           <p className="text-xs font-mono text-muted-foreground">Files you share will appear here</p>
                         </div>
                         <Link to="/app" className="text-[10px] font-mono phosphor-text hover:underline tracking-wider">Go to dashboard →</Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  history.map((item) => {
                    const stats = liveStats[item.id];
                    const isActive = stats ? stats.active : true;
                    const isSelected = selectedIds.has(item.id);

                    return (
                      <tr key={item.id} className={cn("group transition-all duration-300 relative z-10", isSelected ? "bg-primary/5" : "hover:bg-primary/3")}>
                        <td className="pl-6 sm:pl-10 py-6 sm:py-8">
                          <div className="flex items-center gap-3 sm:gap-5">
                            <div className={cn(
                              "p-3 sm:p-4 rounded-md sm:rounded-lg border transition-all duration-500 shadow-inner shrink-0",
                              !isActive ? "bg-zinc-950 border-zinc-900 text-zinc-800" : "bg-black/40 border-primary/10 text-primary group-hover:border-primary/25 group-hover:shadow-[0_0_20px_rgba(99,102,241,0.08)]"
                            )}>
                              {item.type === 'request' ? <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" /> : (item.type === 'qr' ? <QrCode className="w-4 h-4 sm:w-5 sm:h-5" /> : <FileText className="w-4 h-4 sm:w-5 sm:h-5" />)}
                            </div>
                            <div className="min-w-0 max-w-[120px] xs:max-w-[180px] sm:max-w-xs">
                              <p className={cn("text-sm sm:text-lg font-mono font-semibold tracking-tight truncate leading-none mb-1 sm:mb-2", !isActive ? "text-muted-foreground line-through" : "text-white")}>{item.filename}</p>
                               <div className="flex items-center gap-2">
                                 <span className={cn("text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-sm", isActive ? "retro-badge-green" : "bg-secondary text-muted-foreground")}>
                                   {isActive ? 'Live' : 'Off'}
                                 </span>
                                 <p className="text-[8px] sm:text-[9px] font-mono font-semibold text-muted-foreground tracking-wider truncate">ID: {item.id}</p>
                               </div>
                               <div className="md:hidden flex items-center gap-3 mt-1">
                                 <span className="text-[9px] font-mono text-muted-foreground tracking-wider">{isActive ? formatExpiry(stats?.expires_at || item.expiresAt) : 'Offline'}</span>
                                 <span className="text-[9px] font-mono text-muted-foreground tracking-wider">{stats ? stats.downloads : '--'}/{stats?.max_downloads || '∞'}</span>
                               </div>
                            </div>
                          </div>
                        </td>
                        <td className="hidden md:table-cell px-6 py-8">
                          <div className="flex flex-col gap-2">
                            <span className="text-[9px] font-mono font-semibold text-muted-foreground tracking-wider">
                              {isActive ? formatExpiry(stats?.expires_at || item.expiresAt) : 'OFFLINE'}
                            </span>
                          </div>
                        </td>
                        <td className="hidden sm:table-cell px-6 py-8">
                          <div className="flex flex-col gap-2.5">
                            <div className="flex items-center justify-between gap-6">
                              <span className="text-[11px] font-mono font-semibold text-white tabular-nums">
                                {stats ? stats.downloads : '--'} / {stats?.max_downloads || '∞'}
                              </span>
                            </div>
                            <div className="w-20 h-1 bg-black rounded-full overflow-hidden border border-primary/10">
                              <div 
                                className="h-full bg-primary transition-all duration-1000" 
                                style={{ width: stats && stats.max_downloads ? `${Math.min(100, ((stats.downloads || 0) / stats.max_downloads) * 100)}%` : (stats ? '10%' : '0%') }} 
                              />
                            </div>
                          </div>
                        </td>
                        <td className="pr-6 sm:pr-10 py-6 sm:py-8 text-right">
                          <div className="flex justify-end gap-1.5 sm:gap-2">
                            {item.type === 'request' ? (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 sm:h-10 px-3 sm:px-4 bg-primary/8 phosphor-text hover:bg-primary/15 rounded-md font-mono font-semibold text-[8px] sm:text-[10px] tracking-wider flex items-center gap-2"
                                onClick={() => setSelectedInbound(item)}
                              >
                                <Activity className="w-3.5 h-3.5" /> Explore
                              </Button>
                            ) : (
                              <>
                                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground hover:text-white hover:bg-primary/5 rounded-md" onClick={() => handleCopy(item.url)} title="Copy Link">
                                  <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 phosphor-icon hover:bg-primary/5 rounded-md" onClick={() => window.open(item.url, '_blank')} disabled={!isActive} title="Open">
                                  <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                </Button>
                              </>
                            )}
                            <div className="w-px h-4 sm:h-5 bg-primary/10 mx-0.5 sm:mx-1 my-auto" />
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={cn("h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-md transition-all", isRevoking === item.id && "animate-pulse")}
                              onClick={() => handleRevoke(item)}
                              disabled={isRevoking === item.id || !isActive}
                              title="Purge"
                            >
                              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="p-10 border-t border-primary/8 bg-primary/3 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex gap-8">
              <div className="space-y-1">
                 <p className="retro-label">Total</p>
                 <p className="text-[11px] font-mono font-semibold text-muted-foreground">{history.length} items</p>
              </div>
              <div className="space-y-1">
                 <p className="retro-label">Local</p>
                  <button onClick={() => setShowClearConfirm(true)} className="text-[11px] font-mono font-semibold text-red-500/50 hover:text-red-500 transition-colors">CLEAR</button>
              </div>
            </div>
            <div className="px-6 py-3 bg-black/40 rounded-md border border-primary/10">
               <span className="text-[10px] font-mono font-semibold phosphor-text tracking-wider">End-to-end encrypted</span>
             </div>
           </div>
         </div>
        </div>
       )}

       <Dialog open={!!selectedInbound} onOpenChange={(open) => !open && setSelectedInbound(null)}>
        <DialogContent className="bg-card border-primary/12 text-white max-w-2xl rounded-md p-0 overflow-hidden">
          {selectedInbound && (
            <div className="p-8 sm:p-12 space-y-8">
              <DialogHeader className="text-left space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary/8 rounded-md phosphor-icon border border-primary/12">
                    <UserPlus className="w-6 h-6" />
                  </div>
                  <div>
                    <DialogTitle className="text-2xl font-semibold tracking-tight font-mono phosphor-text-bright">Inbound Explorer</DialogTitle>
                    <p className="retro-label">Channel: {selectedInbound.filename}</p>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {!liveStats[selectedInbound.id]?.uploads || liveStats[selectedInbound.id]?.uploads?.length === 0 ? (
                  <div className="py-20 text-center space-y-4 opacity-30">
                    <Activity className="w-12 h-12 mx-auto text-muted-foreground" />
                    <p className="retro-label">No uploads yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="retro-label pl-2">Received files</p>
                    {liveStats[selectedInbound.id]?.uploads?.map((upload: any) => (
                      <div key={upload.id} className="p-6 bg-primary/3 rounded-md border border-primary/8 flex items-center justify-between group hover:border-primary/15 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-black/40 rounded-md border border-primary/10 phosphor-icon shadow-inner">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-mono font-semibold text-white tracking-tight truncate max-w-[150px] sm:max-w-[200px]">{upload.filename}</p>
                            <p className="text-[9px] font-mono font-semibold text-muted-foreground tracking-wider">{fmtBytes(upload.size)} • {new Date(upload.timestamp).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <Button 
                          onClick={() => window.open(`${window.location.origin}/s/${upload.id}`, '_blank')}
                          className="bg-primary text-black hover:bg-primary/90 h-10 px-6 rounded-md font-mono font-semibold text-[9px] tracking-wider"
                        >
                          Open
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-black/40 p-6 rounded-md border border-primary/8 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 phosphor-icon" />
                  <span className="text-[10px] font-mono font-semibold text-white tracking-wider">Verification</span>
                </div>
                <p className="text-[10px] font-mono font-semibold text-muted-foreground tracking-tight leading-relaxed">
                  Files sent through this link are encrypted with the passphrase you defined. You must have that passphrase to decrypt them locally.
                </p>
              </div>
            </div>
          )}
          {selectedInbound && (
            <div className="bg-primary/3 p-6 border-t border-primary/8 flex justify-between items-center">
               <Button variant="ghost" onClick={() => handleCopy(selectedInbound.url || '')} className="text-muted-foreground hover:text-white text-[9px] font-mono font-semibold tracking-wider gap-2">
                  <Copy className="w-3.5 h-3.5" /> Copy link
               </Button>
               <Button onClick={() => setSelectedInbound(null)} className="bg-primary/5 text-muted-foreground hover:bg-primary/10 hover:text-white text-[9px] font-mono font-semibold tracking-wider px-8 rounded-md">Close</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!itemToRevoke} onOpenChange={(open) => !open && setItemToRevoke(null)}>
        <DialogContent className="bg-card border-primary/12">
          <DialogHeader>
            <DialogTitle className="font-mono phosphor-text-bright">Revoke Asset</DialogTitle>
            <DialogDescription>This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground font-mono">
            Permanently revoke <span className="phosphor-text font-medium">{itemToRevoke?.filename}</span>? This cannot be undone.
          </p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="outline" onClick={() => setItemToRevoke(null)} className="text-[10px] font-mono tracking-wider border-primary/12">Cancel</Button>
            <Button variant="destructive" onClick={confirmRevoke} disabled={isRevoking === itemToRevoke?.id} className="text-[10px] font-mono tracking-wider">
              {isRevoking === itemToRevoke?.id ? 'Revoking...' : 'Revoke'}
            </Button>
          </div>
        </DialogContent>
       </Dialog>

      <Dialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <DialogContent className="bg-card border-primary/12">
          <DialogHeader>
            <DialogTitle className="font-mono phosphor-text-bright">Clear local history</DialogTitle>
            <DialogDescription>This will remove all files from your local history.</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground font-mono">
            This only removes local records. Server-side files will remain active until they expire.
          </p>
          <div className="flex gap-3 justify-end mt-4">
            <Button variant="outline" onClick={() => setShowClearConfirm(false)} className="text-[10px] font-mono tracking-wider border-primary/12">Cancel</Button>
            <Button variant="destructive" onClick={() => { clearHistory(); setShowClearConfirm(false); }} className="text-[10px] font-mono tracking-wider">
              Clear history
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}

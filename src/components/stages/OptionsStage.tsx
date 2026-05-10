import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Lock, FileText, Code2, QrCode, Trash2, Shuffle, ChevronDown, Copy, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { SECURITY_MODES, EXPIRY_OPTIONS, EXPIRY_OPTIONS_PRO, DOWNLOAD_OPTIONS } from '../../lib/constants';
import type { EncryptionMode } from '../../lib/encryption';
import { TIERS } from '../../lib/tiers';
import { toast } from 'sonner';

interface OptionsStageProps {
  file: File;
  inputMode: string;
  pushName: string;
  setPushName: (v: string) => void;
  mode: EncryptionMode;
  setMode: (v: EncryptionMode) => void;
  password: string;
  setPassword: (v: string) => void;
  generatedPassphrase: string;
  expiresAt: string;
  setExpiresAt: (v: string) => void;
  maxDownloads: string;
  setMaxDownloads: (v: string) => void;
  burnAfterReading: boolean;
  setBurnAfterReading: (v: boolean) => void;
  retrievalStep: boolean;
  setRetrievalStep: (v: boolean) => void;
  handleUpload: () => void;
  handleReset: () => void;
  generatePassword: (len: number) => string;
  fmtBytes: (n: number) => string;
  isPro: boolean;
  onUpgrade: (feature: string) => void;
}

export default function OptionsStage({
  file,
  inputMode,
  pushName,
  setPushName,
  mode,
  setMode,
  password,
  setPassword,
  generatedPassphrase,
  expiresAt,
  setExpiresAt,
  maxDownloads,
  setMaxDownloads,
  burnAfterReading,
  setBurnAfterReading,
  retrievalStep,
  setRetrievalStep,
  handleUpload,
  handleReset,
  generatePassword,
  fmtBytes,
  isPro,
  onUpgrade,
}: OptionsStageProps) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="animate-slide-up space-y-8">
      <div className="glass-panel p-8 sm:p-12 rounded-md shadow-2xl border border-primary/12 space-y-10 text-left relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="bg-black/30 rounded-md p-4 flex items-center gap-4 border border-primary/8 shadow-inner text-left relative z-10">
          <div className="p-3 crt-panel rounded-md shadow-xl text-primary shrink-0 border-primary/15">
            {inputMode === 'snippet' ? <Code2 className="w-5 h-5 phosphor-icon" /> : (inputMode === 'qr' ? <QrCode className="w-5 h-5 phosphor-icon" /> : <FileText className="w-5 h-5 phosphor-icon" />)}
          </div>
          <div className="min-w-0 flex-1">
            <Input
              value={pushName || file.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPushName(e.target.value)}
              className="bg-transparent border-none p-0 h-auto text-lg font-mono font-medium phosphor-text-bright tracking-wider focus-visible:ring-0"
               placeholder="File name..."
            />
            <p className="retro-label mt-1">{fmtBytes(file.size)} • Ready to encrypt</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleReset} className="text-muted-foreground/30 hover:text-destructive h-10 w-10 p-0 shrink-0 transition-colors">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-10 relative z-10">
          <div className="space-y-4">
            <h3 className="retro-label">Security level</h3>
            <div className="grid grid-cols-1 gap-3">
              {SECURITY_MODES.map((opt) => {
                const isProOnly = !isPro && !TIERS.free.encryptionModes.includes(opt.value as 'quick');
                return (
                  <label key={opt.value} className={`flex cursor-pointer items-center gap-4 rounded-md p-5 border transition-all duration-500 ${mode === opt.value ? 'bg-primary/5 border-primary shadow-xl scale-[1.01] ring-1 ring-primary/30' : isProOnly ? 'border-primary/8 bg-black/10 opacity-50 cursor-not-allowed' : 'border-primary/8 bg-black/15 hover:border-primary/15 opacity-60'}`} onClick={() => { if (isProOnly) { onUpgrade(opt.label + ' encryption'); return; } setMode(opt.value as EncryptionMode); }}>
                    <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${mode === opt.value ? 'border-primary bg-primary' : 'border-primary/20'}`}>
                      {mode === opt.value && <div className="w-1.5 h-1.5 bg-primary-foreground rounded-full" />}
                    </div>
                    <div>
                      <p className="text-sm font-mono font-medium phosphor-text tracking-wider">{opt.label} {isProOnly && <Lock className="w-3 h-3 inline ml-1 opacity-50" />}</p>
                      <p className="retro-label mt-1.5">{opt.desc}</p>
                      {opt.value === 'quick' && mode === 'quick' && (
                        <div className="flex items-start gap-2 mt-3 p-3 rounded-md bg-yellow-500/5 border border-yellow-500/15">
                          <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 shrink-0 mt-0.5" />
                          <p className="text-[11px] font-mono text-yellow-500/80 leading-relaxed">Anyone with this link can decrypt your file. The key is embedded in the URL.</p>
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {mode === 'password' && (
            <div className="relative animate-fade-in">
              <Input type={showPassword ? "text" : "password"} placeholder="Define access passphrase..." value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} className="h-14 border-primary/10 bg-black/40 focus:border-primary/30 rounded-md text-sm px-6 font-mono font-medium shadow-inner pr-40 caret-primary" />
              <div className="absolute right-2 top-2 flex gap-2">
                <Button variant="ghost" onClick={() => setShowPassword(!showPassword)} className="h-10 bg-primary/5 text-muted-foreground hover:phosphor-text rounded-md px-3">
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </Button>
                <Button variant="ghost" onClick={() => setPassword(generatePassword(16))} className="h-10 bg-primary/8 phosphor-text hover:bg-primary/15 rounded-md gap-2 font-mono text-[9px] tracking-wider px-4 flex items-center">
                  <Shuffle className="w-3 h-3" /> Randomize
                </Button>
              </div>
            </div>
          )}

          {mode === 'generated' && (
            <div className="animate-fade-in rounded-md bg-black/30 border border-primary/8 p-8 shadow-inner text-center">
              <p className="retro-label mb-4">Auto-generated passphrase</p>
              <div className="flex items-center justify-center gap-3">
                <code className="block font-mono text-primary text-xl font-medium break-all tracking-wider leading-relaxed phosphor-text">{generatedPassphrase}</code>
                <Button variant="ghost" onClick={async () => { try { await navigator.clipboard.writeText(generatedPassphrase); toast.success('Passphrase copied'); } catch { const ta = document.createElement('textarea'); ta.value = generatedPassphrase; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); toast.success('Passphrase copied'); } }} className="shrink-0 h-10 w-10 p-0 text-muted-foreground hover:phosphor-text">
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center justify-center gap-2 mt-4">
                <AlertTriangle className="w-3 h-3 text-yellow-500/70" />
                <p className="text-[11px] font-mono text-yellow-500/70">Save this passphrase — it cannot be recovered</p>
              </div>
            </div>
          )}

          <div className="pt-10 border-t border-primary/8 section-divider relative grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="retro-label pl-2">Link expires</label>
              <div className="relative">
                <select value={expiresAt} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setExpiresAt(e.target.value)} className="w-full h-12 rounded-md bg-black/40 border border-primary/10 px-6 text-[11px] font-mono tracking-wider text-foreground/80 appearance-none cursor-pointer [&>option]:bg-zinc-900 [&>option]:text-zinc-100 focus:border-primary/30"                 title="Select when the link expires">
                  {(isPro ? EXPIRY_OPTIONS_PRO : EXPIRY_OPTIONS).map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
                </select>
                <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 phosphor-icon opacity-40 pointer-events-none" />
              </div>
            </div>
            <div className="space-y-3">
              <label className="retro-label pl-2">Max views</label>
              <div className="relative">
                <select value={maxDownloads} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setMaxDownloads(e.target.value)} className="w-full h-12 rounded-md bg-black/40 border border-primary/10 px-6 text-[11px] font-mono tracking-wider text-foreground/80 appearance-none cursor-pointer [&>option]:bg-zinc-900 [&>option]:text-zinc-100 focus:border-primary/30"                 title="Select maximum view count">
                  {DOWNLOAD_OPTIONS.filter(opt => !opt.proOnly || isPro).map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}{opt.proOnly ? ' (Pro)' : ''}</option>))}
                </select>
                <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 phosphor-icon opacity-40 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-primary/8 section-divider relative grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-4 p-4 bg-black/10 rounded-md cursor-pointer border border-transparent hover:border-primary/10 transition-all group" onClick={() => setRetrievalStep(!retrievalStep)}>
              <Checkbox id="retrieval" checked={retrievalStep} onCheckedChange={(checked) => setRetrievalStep(checked as boolean)} className="h-4 w-4 rounded border-primary/20 data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
              <label htmlFor="retrieval" className="retro-label group-hover:text-muted-foreground/70 cursor-pointer select-none">Require confirmation to view</label>
            </div>
            <div className="flex items-center gap-4 p-4 bg-black/10 rounded-md cursor-pointer border border-transparent hover:border-primary/10 transition-all group" onClick={() => { if (!isPro) { onUpgrade('Burn after viewing'); return; } setBurnAfterReading(!burnAfterReading); }}>
              <Checkbox id="burn" checked={burnAfterReading} onCheckedChange={(checked) => { if (!isPro) { onUpgrade('Burn after viewing'); return; } setBurnAfterReading(checked as boolean); }} className="h-4 w-4 rounded border-primary/20 data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
              <label htmlFor="burn" className="retro-label group-hover:text-muted-foreground/70 cursor-pointer select-none">Burn after viewing {!isPro && <Lock className="w-3 h-3 inline ml-1 opacity-50" />}</label>
            </div>
          </div>
        </div>
        <Button onClick={handleUpload} disabled={mode === 'password' && !password} className="w-full py-6 text-[11px] font-mono font-medium rounded-md shadow-2xl tracking-wider retro-btn-primary text-primary-foreground hover:brightness-110 transition-all relative z-10">Encrypt & share</Button>
        <button onClick={handleReset} className="w-full retro-label hover:text-muted-foreground/60 transition-colors py-2 block relative z-10 text-center">Cancel</button>
      </div>
    </div>
  );
}

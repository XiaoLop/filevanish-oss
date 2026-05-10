import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { UserPlus, Copy } from 'lucide-react';
import QRCode from 'qrcode';

interface RequestSuccessStageProps {
  requestLink: string;
  handleCopy: (text: string) => void;
  handleReset: () => void;
  navigate: (path: string) => void;
}

export default function RequestSuccessStage({ requestLink, handleCopy, handleReset, navigate }: RequestSuccessStageProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(requestLink, { width: 160, margin: 2, color: { dark: '#000', light: '#fff' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, [requestLink]);

  return (
    <div className="animate-fade-in space-y-10 max-w-2xl mx-auto">
      <div className="glass-panel rounded-2xl p-12 text-center border border-primary/20 shadow-2xl relative overflow-hidden">
        <div className="mb-8 text-primary/80">
          <UserPlus className="w-12 h-12 mx-auto" strokeWidth={1} />
        </div>
        <h2 className="text-3xl font-mono font-semibold tracking-wide phosphor-text-bright text-center">Request created</h2>
        <p className="text-[10px] text-primary font-medium uppercase tracking-[0.2em] mt-3 mb-12 text-center">Share this link to collect files</p>

        <div className="space-y-8 max-w-md mx-auto">
          <div className="text-left space-y-3">
            <label className="text-[10px] font-medium uppercase text-muted-foreground/60 pl-2 tracking-[0.2em]">Request link</label>
            <div className="bg-background/50 text-foreground h-14 flex items-center px-6 rounded-xl border border-border/50 shadow-inner font-sans text-xs group">
              <span className="truncate flex-1 text-left opacity-80">{requestLink}</span>
              <Copy className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary cursor-pointer transition-colors ml-4" onClick={() => handleCopy(requestLink)} />
            </div>
          </div>

          <div className="flex justify-center py-6">
            <div className="inline-block rounded-2xl glass-panel border border-border/50 p-6 shadow-xl">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Request QR" className="w-[160px] h-[160px] rounded-xl" />
              ) : (
                <div className="w-[160px] h-[160px] bg-black/5 animate-pulse rounded-xl" />
              )}
               <p className="mt-4 text-[9px] font-medium uppercase tracking-[0.2em] text-muted-foreground/40">QR code</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button onClick={() => handleCopy(requestLink)} className="py-4 text-[11px] font-medium rounded-xl shadow-xl uppercase tracking-[0.2em] bg-primary text-primary-foreground hover:bg-primary/90">Copy link</Button>
            <Button variant="outline" onClick={() => {
              const slug = requestLink.split('/').pop();
              if (slug) navigate(`/app?request=${slug}`);
            }} className="py-4 text-[11px] font-medium rounded-xl border border-border/50 hover:bg-secondary/50 text-muted-foreground uppercase tracking-[0.2em] transition-all">Manage request</Button>
          </div>
           <button onClick={handleReset} className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/40 hover:text-primary transition-colors mx-auto block pt-4">New request</button>
        </div>
      </div>
    </div>
  );
}
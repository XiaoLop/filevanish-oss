import { Button } from '@/components/ui/button';
import { ShieldCheck, Copy, ArrowRight } from 'lucide-react';
import type { UploadResult } from '../../hooks/useUpload';

interface SuccessStageProps {
  uploadResult: UploadResult;
  handleCopy: (text: string) => void;
  handleReset: () => void;
  navigate: (path: string) => void;
}

export default function SuccessStage({ uploadResult, handleCopy, handleReset, navigate }: SuccessStageProps) {
  const shareUrl = uploadResult.share_url + (uploadResult.raw_key ? '#' + uploadResult.raw_key : '');

  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      <div className="crt-panel rounded-md p-12 sm:p-16 text-center border border-primary/20 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="mb-10 relative z-10">
          <ShieldCheck className="w-14 h-14 mx-auto phosphor-icon" strokeWidth={1} />
        </div>
        <h2 className="text-3xl font-mono font-medium phosphor-text-bright text-center relative z-10">Link ready!</h2>
        <p className="retro-label mt-4 mb-12 text-center relative z-10">Your file is encrypted and ready to share</p>

        <div className="space-y-10 max-w-md mx-auto relative z-10">
          <div className="text-left space-y-3">
            <label className="retro-label pl-2">Share link</label>
            <div className="bg-black/40 text-foreground h-14 flex items-center px-6 rounded-md border border-primary/15 shadow-inner font-mono text-sm group">
              <span className="truncate flex-1 text-left">{shareUrl}</span>
              <Copy className="w-5 h-5 phosphor-icon cursor-pointer transition-colors ml-4" onClick={() => handleCopy(shareUrl)} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button onClick={() => handleCopy(shareUrl)} className="py-4 text-[11px] font-mono font-medium rounded-md shadow-xl tracking-wider retro-btn-primary text-primary-foreground hover:brightness-110">Copy link</Button>
            <Button variant="outline" onClick={() => window.open(shareUrl, '_blank')} className="py-4 text-[10px] font-mono font-medium rounded-md border border-primary/15 hover:bg-primary/5 text-muted-foreground hover:phosphor-text tracking-wider transition-all text-center">View file</Button>
          </div>
          {uploadResult.raw_key && <p className="text-center retro-label text-yellow-500/70 mt-2">This will use one of your view limits</p>}

          <div className="pt-8 border-t border-primary/10 section-divider relative flex flex-col gap-4">
            <button onClick={() => navigate('/app/vault')} className="retro-label hover:phosphor-text transition-all flex items-center justify-center gap-3">
              <ShieldCheck className="w-3.5 h-3.5" /> Manage files
            </button>
            <button onClick={handleReset} className="retro-label hover:phosphor-text transition-all flex items-center justify-center gap-3 mx-auto">
              New share <ArrowRight className="w-3.5 h-3.5 ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

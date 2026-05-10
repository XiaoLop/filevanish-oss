import { Progress } from '@/components/ui/progress';
import { FileText, ShieldCheck, Lock, Cpu, Globe } from 'lucide-react';

interface EncryptionProgressProps {
  filename: string;
  size: string;
  progress: number;
}

export default function EncryptionProgress({ filename, size, progress }: EncryptionProgressProps) {
  return (
    <div className="crt-panel rounded-md p-8 sm:p-12 overflow-hidden animate-fade-in border border-primary/15 shadow-2xl min-w-0 sm:min-w-[450px]">
      <div className="absolute inset-0 bg-primary/5 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(to bottom, transparent, rgba(99, 102, 241, 0.08), transparent)',
        height: '10%',
        width: '100%',
        top: `${(progress % 100)}%`,
        transition: 'top 0.2s ease-out'
      }} />
      
      <div className="relative z-10">
        <div className="flex flex-col items-center text-center gap-10">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/8 rounded-md border border-primary/12">
                <Lock className="w-4 h-4 phosphor-icon" />
              </div>
              <span className="retro-label">Encrypting</span>
            </div>
            <div className="retro-badge-green flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-primary/5 rounded-full blur-3xl opacity-30"></div>
            <div className="relative w-28 h-28 bg-black/40 border border-primary/12 rounded-md flex items-center justify-center phosphor-icon shadow-inner">
              <FileText className="w-14 h-14" strokeWidth={1} />
            </div>
          </div>

          <div className="w-full space-y-8">
            <div className="space-y-3">
              <h3 className="font-mono text-2xl phosphor-text-bright tracking-wider truncate max-w-sm mx-auto">{filename}</h3>
              <p className="retro-label">{size} • Secure Handover</p>
            </div>
            
            <div className="space-y-4">
              <Progress value={progress} className="h-1 rounded-full bg-primary/10 overflow-hidden">
                 <div className="h-full bg-primary transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
              </Progress>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/40 shadow-[0_0_8px_rgba(99,102,241,0.4)]"></div>
                  <span className="retro-label">
                    Zero-Knowledge Sealing
                  </span>
                </div>
                <span className="font-mono font-medium text-sm phosphor-text tabular-nums">{progress}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="p-4 bg-black/30 rounded-md border border-primary/8 flex items-center gap-4">
                <Cpu className="w-5 h-5 text-muted-foreground/40" />
                <div className="text-left">
                  <p className="retro-label">Engine</p>
                  <p className="text-[10px] font-mono font-semibold phosphor-text tracking-tight">Web Crypto</p>
                </div>
              </div>
              <div className="p-4 bg-black/30 rounded-md border border-primary/8 flex items-center gap-4">
                <Globe className="w-5 h-5 text-muted-foreground/40" />
                <div className="text-left">
                  <p className="retro-label">Region</p>
                  <p className="text-[10px] font-mono font-semibold phosphor-text tracking-tight">Singapore</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

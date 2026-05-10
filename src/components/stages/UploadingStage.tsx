import { Progress } from '@/components/ui/progress';
import { Lock } from 'lucide-react';

interface UploadingStageProps {
  progress: number;
  fileSize: string;
}

export default function UploadingStage({ progress, fileSize }: UploadingStageProps) {
  return (
    <div className="flex flex-col items-center justify-center h-[350px] text-center space-y-10 crt-panel rounded-md border border-primary/15 shadow-2xl relative overflow-hidden">
      <div className="absolute inset-0 bg-primary/5 animate-pulse opacity-15 pointer-events-none" />
      <div className="relative w-24 h-24 flex items-center justify-center">
        <div className="absolute inset-0 bg-primary/8 rounded-full blur-2xl" />
        <div className="relative crt-panel rounded-full w-full h-full flex items-center justify-center border-primary/20">
          <Lock className="w-10 h-10 phosphor-icon animate-pulse" strokeWidth={1} />
        </div>
      </div>
      <div className="space-y-4 text-center relative z-10">
        <p className="font-mono text-3xl tracking-wider phosphor-text-bright leading-none">Uploading...</p>
        <p className="retro-label">Encrypted file transfer</p>
      </div>
      <div className="w-full max-w-sm space-y-4 mx-auto px-12 relative z-10">
        <Progress value={progress} className="h-1 rounded-full bg-primary/10 overflow-hidden">
          <div className="h-full bg-primary transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
        </Progress>
        <div className="flex justify-between text-[9px] font-mono font-medium tracking-wider">
          <span className="phosphor-text">{progress}% AES-256-GCM</span>
          <span className="text-primary/50">{fileSize}</span>
        </div>
      </div>
    </div>
  );
}

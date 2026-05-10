import { Progress } from '@/components/ui/progress';

interface LoadingProgressProps {
  stage: 'encrypting' | 'uploading' | 'downloading' | 'decrypting';
  filename: string;
  progress: number;
  size?: string;
}

const STAGE_LABELS = {
  encrypting: 'Encrypting in your browser...',
  uploading: 'Uploading securely...',
  downloading: 'Downloading...',
  decrypting: 'Decrypting in your browser...',
};

const STAGE_ICONS = {
  encrypting: '🔒',
  uploading: '📤',
  downloading: '📥',
  decrypting: '🔓',
};

export default function LoadingProgress({ stage, filename, progress, size }: LoadingProgressProps) {
  return (
    <div className="relative glass-card rounded-3xl p-10 overflow-hidden animate-fade-in border-indigo-500/20">
      {/* Animated scan line */}
      <div className="scan-line" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-6">
          <div className="text-5xl animate-pulse">{STAGE_ICONS[stage]}</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="truncate font-bold text-xl">{filename}</span>
              {size && <span className="ml-4 text-sm font-semibold text-muted-foreground bg-secondary/80 px-2 py-1 rounded-lg">{size}</span>}
            </div>
            
            <Progress value={progress} className="h-4 rounded-full" />
            
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-indigo-500 animate-bounce">✨</span>
                <span className="font-bold text-sm text-indigo-400 animate-pulse tracking-wide uppercase">
                  {STAGE_LABELS[stage]}
                </span>
              </div>
              <span className="font-bold text-lg text-indigo-400">{progress}%</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Visual flair */}
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <svg width="100" height="100" viewBox="0 0 100 100">
          <rect x="10" y="10" width="80" height="80" rx="20" fill="none" stroke="currentColor" strokeWidth="0.5" className="animate-pulse" />
          <path d="M30 50 L70 50 M50 30 L50 70" stroke="currentColor" strokeWidth="0.5" className="animate-spin" style={{ transformOrigin: 'center', animationDuration: '5s' }} />
        </svg>
      </div>
    </div>
  );
}

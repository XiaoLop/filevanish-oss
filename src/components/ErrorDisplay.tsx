import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

interface ErrorDisplayProps {
  title: string;
  message: string;
  onRetry?: () => void;
  onChooseDifferent?: () => void;
}

export default function ErrorDisplay({ title, message, onRetry, onChooseDifferent }: ErrorDisplayProps) {
  return (
    <div className="glass-panel rounded-sm border-destructive/20 bg-destructive/5 p-12 animate-fade-in shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-destructive/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="flex flex-col items-center text-center gap-10">
        <div className="p-6 bg-destructive/10 rounded-full text-destructive shadow-inner">
          <AlertCircle className="w-12 h-12" strokeWidth={1} />
        </div>
        <div className="flex-1 space-y-6">
          <div>
            <h3 className="text-3xl font-mono font-semibold phosphor-text-bright tracking-tight mb-3">{title}</h3>
            <p className="text-sm text-muted-foreground/60 font-medium leading-relaxed max-w-md mx-auto uppercase tracking-widest">{message}</p>
          </div>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            {onRetry && (
              <Button onClick={onRetry} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-medium h-12 px-10 rounded-sm shadow-xl uppercase tracking-[0.2em] text-[10px]">
                 Try again
              </Button>
            )}
            {onChooseDifferent && (
              <Button variant="outline" onClick={onChooseDifferent} className="border-border/50 text-muted-foreground hover:bg-secondary/50 font-medium h-12 px-10 rounded-sm uppercase tracking-[0.2em] text-[10px]">
                Purge Selection
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

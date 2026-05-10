import { Loader2 } from 'lucide-react';

export default function UploadSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      {/* Drop zone skeleton */}
      <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-8 text-center">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-zinc-800 rounded w-48 mx-auto"></div>
            <div className="h-3 bg-zinc-900 rounded w-32 mx-auto"></div>
          </div>
        </div>
      </div>
      
      {/* Progress bar skeleton */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-zinc-500">
          <div className="h-3 bg-zinc-900 rounded w-16"></div>
          <div className="h-3 bg-zinc-900 rounded w-12"></div>
        </div>
        <div className="h-2 bg-zinc-900 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-500 rounded-full animate-pulse"
            style={{ width: '45%' }}
          ></div>
        </div>
      </div>
      
      {/* Encryption status skeleton */}
      <div className="flex items-center justify-between p-4 bg-zinc-900/50 rounded-xl border border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-800 rounded-full"></div>
          <div className="space-y-1">
            <div className="h-3 bg-zinc-800 rounded w-24"></div>
            <div className="h-2 bg-zinc-900 rounded w-16"></div>
          </div>
        </div>
        <div className="h-6 bg-indigo-500/20 rounded w-16"></div>
      </div>
    </div>
  );
}

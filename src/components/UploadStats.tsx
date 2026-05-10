import { useEffect, useState } from 'react';
import { Gauge, Zap, Clock } from 'lucide-react';

interface UploadStatsProps {
  speed: number; // bytes per second
  progress: number; // 0-100
  fileSize: number; // bytes
}

export function UploadStats({ speed, progress, fileSize }: UploadStatsProps) {
  const [timeRemaining, setTimeRemaining] = useState<string>('--:--');
  const [compressionRatio] = useState<number>(1.0);

  useEffect(() => {
    if (speed > 0 && progress > 0) {
      const remainingBytes = fileSize * (1 - progress / 100);
      const seconds = Math.floor(remainingBytes / speed);
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      setTimeRemaining(`${minutes}:${remainingSeconds.toString().padStart(2, '0')}`);
    }
  }, [speed, progress, fileSize]);

  const formatSpeed = (bytesPerSecond: number): string => {
    if (bytesPerSecond >= 1024 * 1024) {
      return `${(bytesPerSecond / (1024 * 1024)).toFixed(1)} MB/s`;
    }
    if (bytesPerSecond >= 1024) {
      return `${(bytesPerSecond / 1024).toFixed(1)} KB/s`;
    }
    return `${Math.floor(bytesPerSecond)} B/s`;
  };

  return (
    <div className="grid grid-cols-3 gap-4 p-4 bg-zinc-900/50 rounded-lg">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Zap className="w-4 h-4 text-indigo-400" />
          <span className="text-sm text-zinc-400">Speed</span>
        </div>
        <div className="font-mono text-lg">{formatSpeed(speed)}</div>
      </div>
      
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Clock className="w-4 h-4 text-blue-400" />
          <span className="text-sm text-zinc-400">Remaining</span>
        </div>
        <div className="font-mono text-lg">{timeRemaining}</div>
      </div>
      
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Gauge className="w-4 h-4 text-indigo-400" />
          <span className="text-sm text-zinc-400">Progress</span>
        </div>
        <div className="font-mono text-lg">{progress.toFixed(1)}%</div>
      </div>
      
      {compressionRatio !== 1.0 && (
        <div className="col-span-3 text-center pt-2 border-t border-zinc-800">
          <div className="text-sm text-zinc-400">
            Compression: {(1/compressionRatio).toFixed(2)}x reduction
          </div>
        </div>
      )}
    </div>
  );
}

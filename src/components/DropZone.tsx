import { useRef, useState, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  children?: ReactNode;
  disabled?: boolean;
}

export default function DropZone({ onFileSelect, children, disabled }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [dragCount, setDragCount] = useState(0);
  void dragCount;

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setDragCount(prev => prev + 1);
    setDrag(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragCount(prev => {
      const next = prev - 1;
      if (next === 0) setDrag(false);
      return next;
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragCount(0);
    setDrag(false);
    if (!disabled && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      className={cn(
        "group relative cursor-pointer transition-all w-full",
        drag && "scale-[1.02] ring-2 ring-primary/50 ring-offset-2 ring-offset-background",
        disabled && "cursor-not-allowed opacity-50"
      )}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
        disabled={disabled}
      />
      {children}
    </div>
  );
}
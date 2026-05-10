import EncryptionProgress from '../EncryptionProgress';

interface EncryptingStageProps {
  filename: string;
  size: string;
  progress: number;
}

export default function EncryptingStage({ filename, size, progress }: EncryptingStageProps) {
  return (
    <div className="flex items-center justify-center h-[300px]">
      <EncryptionProgress filename={filename} size={size} progress={progress} />
    </div>
  );
}

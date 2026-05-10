import { EyeOff, Cpu, Trash2, UserX, Shield } from 'lucide-react';

export function PrivacyExplanation() {
  const points = [
    {
      icon: EyeOff,
      title: 'We Never See Your Files',
      description: 'Encryption happens in your browser before anything reaches our servers.',
    },
    {
      icon: Cpu,
      title: 'No AI Training',
      description: 'Your data is never used to train machine learning models.',
    },
    {
      icon: Trash2,
      title: 'Auto-Delete Guarantee',
      description: 'Files are automatically deleted after download or 7 days.',
    },
    {
      icon: UserX,
      title: 'No Account Needed',
      description: 'Share files without creating an account or providing personal information.',
    },
    {
      icon: Shield,
      title: 'Open Source Verification',
      description: 'Our encryption implementation is open for security review.',
    },
  ];

  return (
    <div className="space-y-4">
      <h4 className="font-medium">How We Protect Your Privacy</h4>
      <div className="space-y-3">
        {points.map((point, index) => {
          const Icon = point.icon;
          return (
            <div key={index} className="flex items-start gap-3">
              <Icon className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-zinc-300">{point.title}</p>
                <p className="text-xs text-zinc-500">{point.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

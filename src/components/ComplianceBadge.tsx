import { ShieldCheck, Lock, FileCheck, Shield, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ComplianceBadgeProps {
  type: 'hipaa' | 'gdpr' | 'soc2' | 'encryption' | 'privacy';
  className?: string;
}

export function ComplianceBadge({ type, className }: ComplianceBadgeProps) {
  const badges: Record<string, any> = {
    hipaa: {
      icon: ShieldCheck,
      title: 'HIPAA Compliant',
      description: 'Healthcare data protection standards',
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
    },
    gdpr: {
      icon: FileCheck,
      title: 'GDPR Ready',
      description: 'EU data protection compliance',
      color: 'text-indigo-400',
      bg: 'bg-indigo-400/10',
    },
    soc2: {
      icon: Shield,
      title: 'SOC2 Type II',
      description: 'Security, availability, and privacy',
      color: 'text-purple-400',
      bg: 'bg-purple-400/10',
    },
    encryption: {
      icon: Lock,
      title: 'AES-256-GCM',
      description: 'Military-grade encryption',
      color: 'text-indigo-400',
      bg: 'bg-indigo-400/10',
    },
    privacy: {
      icon: Eye,
      title: 'Privacy First',
      description: 'Zero-knowledge architecture',
      color: 'text-pink-400',
      bg: 'bg-pink-400/10',
    },
  };

  const badge = badges[type];
  const Icon = badge.icon;

  return (
    <div className={cn('rounded-lg p-4 border border-zinc-800', badge.bg, className)}>
      <div className="flex items-center gap-3">
        <Icon className={cn('w-5 h-5', badge.color)} />
        <div>
          <h4 className={cn('font-medium', badge.color)}>{badge.title}</h4>
          <p className="text-xs text-zinc-400 mt-1">{badge.description}</p>
        </div>
      </div>
    </div>
  );
}

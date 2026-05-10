import { Shield, Zap, HardDrive } from 'lucide-react';

const stats = [
  { icon: Shield, label: 'Encryption', value: 'AES-256', description: 'Military-grade encryption standard' },
  { icon: Zap, label: 'Speed', value: '<50ms', description: 'Near-instant client-side processing' },
  { icon: HardDrive, label: 'Max File', value: '2GB', description: 'Share large files without compromise' },
];

export default function StatsBar() {
  return (
    <section className="relative py-16 border-t border-b border-primary/8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:divide-x md:divide-primary/8">
          {stats.map((stat) => (
            <div key={stat.value} className="flex flex-col items-center py-6 md:py-0 md:first:pl-0 md:last:pr-0 px-8">
              <stat.icon className="w-5 h-5 phosphor-icon mb-3" />
              <div className="text-3xl sm:text-4xl font-mono font-bold phosphor-text-bright mb-2">
                {stat.value}
              </div>
              <div className="retro-badge mb-1">
                {stat.label}
              </div>
              <p className="text-[13px] text-muted-foreground/70 text-center">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

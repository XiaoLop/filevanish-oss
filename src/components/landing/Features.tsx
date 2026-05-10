import { Lock, Shield, Eye, Timer, HardDrive, Key, Terminal } from 'lucide-react';

const features = [
  {
    icon: Lock,
    title: 'Client-Side Encryption',
    description: 'Files are encrypted in your browser before they ever leave your device. The server never sees your plaintext.',
  },
  {
    icon: Shield,
    title: 'Zero-Knowledge Proofs',
    description: 'We cannot access, read, or share your files. Your encryption keys never touch our servers.',
  },
  {
    icon: Eye,
    title: 'Self-Destruct Links',
    description: 'Set files to burn after reading or expire automatically. True ephemeral sharing with no trace.',
  },
  {
    icon: Timer,
    title: 'Instant Encryption',
    description: 'AES-256-GCM encryption completes in under 50 milliseconds. Security without the wait.',
  },
  {
    icon: HardDrive,
    title: 'Up to 2GB Files',
    description: 'Share large files securely without compression or quality loss. Full integrity guaranteed.',
  },
  {
    icon: Key,
    title: 'Passphrase Protection',
    description: 'Auto-generated or custom passphrases ensure only intended recipients can decrypt your files.',
  },
];

export default function Features() {
  return (
    <section id="features" className="py-24 sm:py-32">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="retro-badge mb-4 mx-auto">
            <Terminal className="w-3 h-3" />
            <span>Core Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold tracking-tight text-white/90 mb-6">
            Privacy by Design
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-base leading-relaxed">
            Every feature is built around the principle that your data is yours alone. No exceptions, no compromises.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="crt-panel p-8 rounded-md group hover:border-primary/25 transition-all duration-300"
            >
              <div className="p-2.5 bg-primary/4 border border-primary/8 rounded-md w-fit mb-6">
                <feature.icon className="w-5 h-5 phosphor-icon" />
              </div>
              <h3 className="text-sm font-mono font-semibold phosphor-text mb-3 tracking-wide">
                {feature.title}
              </h3>
              <p className="text-[13px] text-muted-foreground/80 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

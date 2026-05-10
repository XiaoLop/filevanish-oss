import { Upload, Lock, Share2, ArrowRight, Terminal } from 'lucide-react';

const steps = [
  {
    icon: Upload,
    step: '01',
    title: 'Upload',
    description: 'Drag and drop any file up to 2GB. Your data stays in your browser — nothing leaves unencrypted.',
  },
  {
    icon: Lock,
    step: '02',
    title: 'Encrypt',
    description: 'AES-256-GCM encryption locks your file client-side in under 50ms. Generate a passphrase or set your own.',
  },
  {
    icon: Share2,
    step: '03',
    title: 'Share',
    description: 'Send the link to your recipient. They decrypt it in their browser with the passphrase. The server never sees the key.',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-24 sm:py-32 border-t border-primary/8">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="retro-badge mb-4 mx-auto">
            <Terminal className="w-3 h-3" />
            <span>How It Works</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold tracking-tight text-white/90">
            Three Steps. Zero Trust.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((step, i) => (
            <div key={step.step} className="relative group">
              <div className="crt-panel p-8 rounded-md h-full hover:border-primary/25 transition-all duration-300">
                <div className="retro-label mb-6">{step.step}</div>
                <div className="p-2.5 bg-primary/4 border border-primary/8 rounded-md w-fit mb-6">
                  <step.icon className="w-5 h-5 phosphor-icon" />
                </div>
                <h3 className="text-lg font-mono font-semibold phosphor-text-bright mb-3 tracking-wide">
                  {step.title}
                </h3>
                <p className="text-[13px] text-muted-foreground/80 leading-relaxed">
                  {step.description}
                </p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden md:flex absolute top-1/2 -right-2 transform -translate-y-1/2 z-10">
                  <ArrowRight className="w-4 h-4 phosphor-icon opacity-30" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

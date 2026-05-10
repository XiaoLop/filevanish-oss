import { Link } from 'react-router-dom';
import { ArrowRight, Terminal } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <div className="absolute inset-0 grid-bg opacity-[0.04]" />
      <div className="scan-beam" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <div className="retro-badge mb-8 mx-auto">
          <Terminal className="w-3 h-3" />
          <span>End-to-end encrypted · Auto-delete</span>
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-mono font-bold tracking-tight leading-[1.1] mb-8">
          <span className="text-white/90">Send files</span>
          <br />
          <span className="phosphor-text-bright phosphor-pulse">that vanish.</span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
          Encrypted in your browser. Burns after one read or auto-expires. Not even we can see them.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/app"
            className="inline-flex items-center gap-2 px-8 py-3.5 retro-btn-primary text-primary-foreground font-medium rounded-md text-[13px] tracking-wider"
          >
            Send a file — free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#features"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-transparent border border-primary/15 font-mono font-medium rounded-md hover:border-primary/30 hover:bg-primary/3 transition-colors text-[13px] tracking-wider phosphor-text"
          >
            How it works
          </a>
        </div>
      </div>
    </section>
  );
}

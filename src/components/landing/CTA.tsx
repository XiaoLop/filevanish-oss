import { Link } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';

export default function CTA() {
  return (
    <section className="py-24 sm:py-32 border-t border-primary/8">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <div className="crt-panel p-12 sm:p-16 rounded-md overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/3 rounded-full blur-[100px]" />
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/4 border border-primary/8 rounded-md mb-8 mx-auto">
              <Lock className="w-6 h-6 phosphor-icon" />
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-mono font-bold tracking-tight phosphor-text-bright mb-6">
              Start sharing privately.
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto mb-10 text-base leading-relaxed">
              No sign-up required. Your first encrypted transfer is seconds away. Because privacy shouldn't need permission.
            </p>
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-8 py-3.5 retro-btn-primary text-primary-foreground font-medium rounded-md text-[13px] tracking-wider"
            >
              Share a File Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

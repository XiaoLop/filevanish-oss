import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface ShellProps {
  children: ReactNode;
}

export default function Shell({ children }: ShellProps) {
  return (
    <>
      <a href="#main-content" className="skip-to-main">Skip to main content</a>
      <div className="min-h-screen bg-background text-foreground selection:bg-violet-100 selection:text-violet-900">
        {/* Subtle top gradient - Midnight Violet */}
        <div className="fixed inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse at top, rgba(139, 92, 246, 0.05) 0%, transparent 50%)'
        }} />

        <main id="main-content" className="relative mx-auto max-w-5xl px-6 py-16 md:py-24">
          {children}
        </main>

        <footer className="relative border-t border-border bg-secondary/30">
          <div className="mx-auto max-w-5xl px-6 py-20">
            <div className="grid grid-cols-1 gap-12 md:grid-cols-4 text-left">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <img src="/favicon.svg" className="h-8 w-8" alt="FileVanish Logo" />
                  <span className="text-xl font-bold tracking-tight text-white">FileVanish</span>
                </div>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed max-w-xs">
                  The most secure way to share files. End-to-end encrypted, zero-knowledge, and no accounts required.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-6 uppercase text-xs tracking-[0.2em]">Product</h4>
                <ul className="space-y-4">
                  <li><Link to="/" className="text-sm font-bold text-muted-foreground hover:text-violet-600 transition-colors uppercase tracking-widest">Home</Link></li>
                  <li><Link to="/about" className="text-sm font-bold text-muted-foreground hover:text-violet-600 transition-colors uppercase tracking-widest">About</Link></li>
                  <li><Link to="/docs" className="text-sm font-bold text-muted-foreground hover:text-violet-600 transition-colors uppercase tracking-widest">Docs</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-white mb-6 uppercase text-xs tracking-[0.2em]">Security</h4>
                <ul className="space-y-4">
                  <li><Link to="/docs#security" className="text-sm font-bold text-muted-foreground hover:text-violet-600 transition-colors uppercase tracking-widest">Protocol</Link></li>
                  <li><Link to="/privacy" className="text-sm font-bold text-muted-foreground hover:text-violet-600 transition-colors uppercase tracking-widest">Privacy</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-white mb-6 uppercase text-xs tracking-[0.2em]">Legal</h4>
                <ul className="space-y-4">
                  <li><Link to="/terms" className="text-sm font-bold text-muted-foreground hover:text-violet-600 transition-colors uppercase tracking-widest">Terms</Link></li>
                  <li><a href="mailto:hello@filevanish.com" className="text-sm font-bold text-muted-foreground hover:text-violet-600 transition-colors uppercase tracking-widest">Report</a></li>
                </ul>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

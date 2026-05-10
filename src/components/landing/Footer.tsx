import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-primary/8 bg-card/20 py-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img src="/logo-mark.svg" className="h-8 w-8 brightness-125" alt="FileVanish Logo" />
              <span className="text-lg font-mono font-medium tracking-tight phosphor-text">FileVanish</span>
            </Link>
            <p className="text-[12px] text-muted-foreground/70 leading-relaxed">
              Absolute privacy. Zero-knowledge architecture. Your files, your control.
            </p>
          </div>
          <div>
            <h4 className="retro-label mb-4">Product</h4>
            <ul className="space-y-2.5">
              <li><a href="#features" className="text-[13px] text-muted-foreground/70 hover:phosphor-text transition-colors">Features</a></li>
              <li><a href="#pricing" className="text-[13px] text-muted-foreground/70 hover:phosphor-text transition-colors">Pricing</a></li>
              <li><a href="#faq" className="text-[13px] text-muted-foreground/70 hover:phosphor-text transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="retro-label mb-4">Legal</h4>
            <ul className="space-y-2.5">
              <li><Link to="/privacy" className="text-[13px] text-muted-foreground/70 hover:phosphor-text transition-colors">Privacy</Link></li>
              <li><Link to="/terms" className="text-[13px] text-muted-foreground/70 hover:phosphor-text transition-colors">Terms</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="retro-label mb-4">Company</h4>
            <ul className="space-y-2.5">
              <li><Link to="/about" className="text-[13px] text-muted-foreground/70 hover:phosphor-text transition-colors">About</Link></li>
              <li><Link to="/docs" className="text-[13px] text-muted-foreground/70 hover:phosphor-text transition-colors">Docs</Link></li>
            </ul>
          </div>
        </div>
        <div className="h-px bg-primary/8 mb-8" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] font-mono text-muted-foreground/40 tracking-wider">
            &copy; {new Date().getFullYear()} FileVanish. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500/40 shadow-[0_0_6px_rgba(74,222,128,0.3)]" />
            <span className="text-[9px] font-mono font-medium text-muted-foreground/40 tracking-wider">
              AES-256-GCM Encrypted
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-b border-primary/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <img src="/logo-mark.svg" className="h-8 w-8 brightness-125 transition-transform duration-700 group-hover:scale-105" alt="FileVanish Logo" />
          <span className="text-lg font-mono font-medium tracking-tight phosphor-text">FileVanish</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text transition-colors tracking-wider">Features</a>
          <a href="#pricing" className="text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text transition-colors tracking-wider">Pricing</a>
          <a href="#faq" className="text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text transition-colors tracking-wider">FAQ</a>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link to="/app?auth=true" className="text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text transition-colors tracking-wider">
            Log In
          </Link>
          <Link
            to="/app?auth=true"
            className="px-5 py-2 text-[11px] font-mono font-medium retro-btn-primary text-primary-foreground rounded-md tracking-wider"
          >
            Sign Up
          </Link>
        </div>

        <button
          className="md:hidden phosphor-icon"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-background border-t border-primary/10 px-6 py-6 space-y-4">
          <a href="#features" onClick={() => setMobileOpen(false)} className="block text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text tracking-wider">Features</a>
          <a href="#pricing" onClick={() => setMobileOpen(false)} className="block text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text tracking-wider">Pricing</a>
          <a href="#faq" onClick={() => setMobileOpen(false)} className="block text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text tracking-wider">FAQ</a>
          <div className="pt-4 border-t border-primary/10 space-y-3">
            <Link to="/app?auth=true" className="block text-[12px] font-mono font-medium text-muted-foreground hover:phosphor-text tracking-wider">Log In</Link>
            <Link to="/app?auth=true" className="block text-[12px] font-mono font-medium phosphor-text tracking-wider">Sign Up</Link>
          </div>
        </div>
      )}
    </nav>
  );
}

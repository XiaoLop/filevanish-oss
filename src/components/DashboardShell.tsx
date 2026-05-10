import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Menu, 
  X, 
  LayoutDashboard,
  ShieldCheck,
  Zap,
  Activity,
  HelpCircle,
  ChevronRight,
  UserPlus,
  Terminal
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useHistory } from '@/hooks/useHistory';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, LogOut, User } from 'lucide-react';

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ping, setPing] = useState<number | null>(null);
  const location = useLocation();
  const { history } = useHistory();
  const { settings } = useTheme();
  const { user, isPro, logout } = useAuth();

  useEffect(() => {
    const checkPing = async () => {
      const url = `${window.location.origin}/favicon.svg?t=${Date.now()}`;
      const start = performance.now();
      try {
        await fetch(url, { method: 'HEAD', cache: 'no-store', mode: 'no-cors' });
        const end = performance.now();
        setPing(Math.round(end - start));
      } catch (e) {
        setPing(null);
      }
    };

    checkPing();
    const interval = setInterval(checkPing, 15000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { label: 'Share', icon: LayoutDashboard, path: '/app' },
    { label: 'Files', icon: ShieldCheck, path: '/app/vault' },
    { label: 'Docs', icon: HelpCircle, path: '/docs' },
    { label: 'About', icon: Zap, path: '/about' },
  ];

  const legalItems = [
    { label: 'Privacy', path: '/privacy' },
    { label: 'Terms', path: '/terms' },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans selection:bg-primary/20 selection:text-primary text-left relative">
      <div className="noise-overlay" />
      <div className="scan-beam" />
      
      <aside className="hidden lg:flex flex-col w-72 bg-card/50 border-r border-primary/10 relative z-20 backdrop-blur-xl">
        <div className="h-24 flex items-center px-8 border-b border-primary/10 section-divider relative shrink-0">
          <Link to="/app" className="flex items-center gap-4 group">
            <div className="relative">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} className="h-10 w-10 object-contain transition-transform duration-700 group-hover:scale-105" alt={`${settings.companyName} Logo`} />
              ) : (
                <img src="/logo-mark.svg" className="h-10 w-10 transition-transform duration-700 group-hover:scale-105 brightness-125" alt="FileVanish Logo" />
              )}
            </div>
            <span className="text-xl font-mono font-medium tracking-tight phosphor-text leading-none">{settings.companyName}</span>
          </Link>
        </div>

        <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar pt-10">
          <nav className="px-6 space-y-1 mb-10 text-left">
            <p className="px-4 mb-4 retro-label">Navigation</p>
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-md text-[12px] font-mono font-medium transition-all group tracking-wider",
                  location.pathname === item.path 
                    ? "bg-primary/8 text-primary border-l-2 border-primary phosphor-text shadow-[inset_0_0_20px_rgba(99,102,241,0.05)]" 
                    : "text-muted-foreground hover:bg-primary/5 hover:phosphor-text"
                )}
              >
                <item.icon className={cn("w-4 h-4 transition-colors", location.pathname === item.path ? "phosphor-icon" : "text-muted-foreground/60 group-hover:phosphor-icon")} />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="px-6 border-t border-primary/8 pt-10 pb-8">
            <div className="px-4 mb-6">
              <p className="retro-label">System Status</p>
            </div>
            
            <div className="px-2 space-y-4">
              <Link to="/app/vault" className="block p-5 crt-panel rounded-md group hover:border-primary/25 transition-all">
                <div className="relative z-10">
                  <p className="retro-label mb-3">Your files</p>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-mono font-bold phosphor-text-bright">{history.length}</span>
                    <ChevronRight className="w-5 h-5 text-muted-foreground/40 group-hover:phosphor-icon transition-colors" />
                  </div>
                </div>
              </Link>

              <div className="p-4 bg-primary/3 rounded-md border border-primary/10">
                <div className="relative z-10">
                  <p className="retro-label mb-3">Status</p>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 phosphor-icon" />
                    <span className="text-[11px] font-mono font-medium phosphor-text tracking-wider">Encrypted</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 border-t border-primary/8 space-y-6 mt-auto">
            <div className="space-y-1 text-left px-2">
              {legalItems.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path}
                  className={cn(
                    "block px-2 py-2 text-[10px] font-mono font-medium transition-colors tracking-wider",
                    location.pathname === item.path ? "phosphor-text" : "text-muted-foreground hover:phosphor-text"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="space-y-2">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-2 py-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/15 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 phosphor-icon" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono font-medium truncate">{user.email}</p>
                      <p className="text-[10px] font-mono text-muted-foreground">{isPro ? 'Pro' : 'Free'}</p>
                    </div>
                  </div>
                  <Link to="/settings" className="flex items-center gap-3 px-4 py-2 rounded-md text-xs font-mono text-muted-foreground hover:phosphor-text">
                    <Settings className="w-3.5 h-3.5" />
                    Settings
                  </Link>
                  <button onClick={logout} className="flex items-center gap-3 px-4 py-2 rounded-md text-xs font-mono text-muted-foreground hover:phosphor-text w-full">
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out
                  </button>
                </>
              ) : (
                <Link to="/app" onClick={() => window.dispatchEvent(new Event('show-auth'))} className="flex items-center justify-center gap-2 h-9 rounded-md border border-primary/15 hover:bg-primary/5 font-mono text-xs phosphor-text">
                  Log in
                </Link>
              )}
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b border-primary/10 bg-background/80 sticky top-0 z-30 shrink-0 backdrop-blur-xl section-divider relative">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10 text-foreground hover:bg-primary/5" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              <Menu className="w-6 h-6" />
            </Button>
            
            <div className="flex items-center gap-3 text-[11px] font-mono font-medium tracking-wider text-muted-foreground">
               <Link to="/app" className="hover:phosphor-text transition-colors">Home</Link>
               <ChevronRight className="w-3.5 h-3.5 opacity-30" />
               <span className="phosphor-text font-semibold font-mono">
                 {location.pathname === '/app' ? 'Share' : location.pathname === '/app/vault' ? 'Files' : location.pathname.replace('/app/', '').replace('/app', '').split('/').pop()?.replace('-', ' ') || 'Dashboard'}
               </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden xs:flex items-center gap-3 px-4 py-2 bg-primary/3 rounded-md border border-primary/10">
              <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
              <span className="text-[10px] font-mono font-medium phosphor-text tracking-wider">Privacy Active</span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-primary/10" />
            <div className="flex items-center gap-3 px-4 py-2 bg-primary/3 rounded-md border border-primary/8 group">
              <Activity className="w-3.5 h-3.5 phosphor-icon" />
              <span className="text-[10px] font-mono font-medium phosphor-text tracking-wider">
                {ping !== null ? `${ping}ms` : '-- ms'}
              </span>
            </div>
          </div>
        </header>

        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden fixed inset-0 z-40 bg-background/90 backdrop-blur-md"
              />
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="lg:hidden fixed inset-y-0 left-0 z-50 w-[300px] bg-card border-r border-primary/10 p-8 shadow-2xl flex flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
              >
                <div className="flex justify-between items-center mb-16">
                  <div className="flex items-center gap-4">
                    <img src="/logo-mark.svg" className="h-8 w-8 brightness-125" alt="FileVanish Logo" />
                    <span className="text-lg font-mono tracking-wider phosphor-text">FileVanish</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                    <X className="w-6 h-6" />
                  </Button>
                </div>
                <nav className="flex-1 space-y-6 overflow-y-auto no-scrollbar">
                  {navItems.map((item) => (
                    <Link 
                      key={item.path} 
                      to={item.path} 
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-5 px-4 py-3 rounded-md text-[13px] font-mono font-medium tracking-wider transition-all",
                        location.pathname === item.path ? "bg-primary/8 phosphor-text border-l-2 border-primary" : "text-muted-foreground active:bg-primary/5"
                      )}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto pt-10 border-t border-primary/10 space-y-4">
                  {legalItems.map((item) => (
                    <Link 
                      key={item.path} 
                      to={item.path} 
                      onClick={() => setMobileMenuOpen(false)} 
                      className="block px-4 py-1 text-[10px] font-mono font-medium text-muted-foreground tracking-wider"
                    >
                      {item.label}
                    </Link>
                  ))}
                  {user ? (
                    <div className="px-4 pt-4 space-y-2">
                      <p className="text-xs font-mono font-medium">{user.email}</p>
                      <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="block text-xs font-mono text-muted-foreground">Settings</Link>
                      <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="block text-xs font-mono text-destructive">Sign out</button>
                    </div>
                  ) : (
                    <div className="px-4 pt-4 space-y-3">
                      <Link to="/app" onClick={() => { setMobileMenuOpen(false); window.dispatchEvent(new Event('show-auth')); }} className="block text-xs font-mono phosphor-text">Log in with email</Link>
                      <a href="/api/auth/google" className="block text-xs font-mono text-muted-foreground hover:phosphor-text transition-colors">Sign in with Google</a>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1 flex flex-col overflow-hidden relative custom-scrollbar bg-background">
          <div className="flex-1 overflow-y-auto relative flex flex-col pb-24 lg:pb-0">
            <div className="max-w-6xl mx-auto w-full p-6 sm:p-20 relative z-10 animate-fade-in flex-1">
              {children}
            </div>
            
            <footer className="w-full py-20 px-8 border-t border-primary/10 section-divider bg-card/30 relative z-10">
              <div className="max-w-5xl mx-auto flex flex-col items-center justify-center text-center gap-12">
                <div className="flex flex-col items-center gap-6">
                  <div className="flex items-center gap-5">
                    {settings.logoUrl ? (
                      <img src={settings.logoUrl} className="h-8 w-8 object-contain opacity-80" alt={settings.companyName} />
                    ) : (
                      <img src="/logo-mark.svg" className="h-8 w-8 opacity-80" alt="FileVanish" />
                    )}
                    <span className="text-lg font-mono tracking-wider phosphor-text leading-none">{settings.companyName}</span>
                  </div>
                   <p className="retro-label">Private. Zero-knowledge architecture.</p>
                </div>
                
                <div className="h-px w-24 bg-primary/20" />
                
                <div className="flex flex-col items-center gap-6">
                  <div className="flex items-center gap-4 group cursor-default">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary/40 group-hover:bg-primary transition-all shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
                     <span className="text-[10px] font-mono font-medium text-muted-foreground/60 group-hover:phosphor-text transition-colors tracking-wider">Encrypted Storage</span>
                  </div>
                  <div className="px-6 py-2 bg-primary/3 rounded-md border border-primary/10">
                    <span className="text-[9px] font-mono font-medium phosphor-text tracking-wider">AES-256-GCM Encrypted</span>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </main>

        <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-2xl border-t border-primary/10 z-40 flex items-center justify-around px-8 pb-[env(safe-area-inset-bottom)] section-divider relative">
          {[
            { icon: LayoutDashboard, path: '/app', label: 'Share' },
            { icon: ShieldCheck, path: '/app/vault', label: 'Files' },
            { icon: HelpCircle, path: '/docs', label: 'Docs' },
            { icon: UserPlus, path: '/about', label: 'About' }
          ].map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={cn(
                "relative flex flex-col items-center gap-2 transition-all active:scale-90 h-12 justify-center",
                location.pathname === item.path ? "phosphor-text" : "text-muted-foreground"
              )}
            >
              {location.pathname === item.path && <motion.div layoutId="mobileNavIndicator" className="absolute -top-px left-2 right-2 h-0.5 bg-primary rounded-full shadow-[0_0_6px_rgba(99,102,241,0.5)]" />}
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-mono font-medium tracking-wider">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

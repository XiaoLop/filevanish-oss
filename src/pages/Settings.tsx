import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import DashboardShell from '@/components/DashboardShell';
import { ShieldCheck, LogOut } from 'lucide-react';

export default function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <DashboardShell>
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Account</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        </div>

        <div className="rounded-xl border border-border/40 bg-card/50 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{user?.email || 'Not logged in'}</p>
            </div>
            <div className="px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              Self-Hosted
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            All features are unlocked on your self-hosted instance.
          </p>
        </div>

        {user && (
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-destructive hover:underline">
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        )}
      </div>
    </DashboardShell>
  );
}

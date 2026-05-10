import { X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface UpgradeModalProps {
  feature: string;
  open: boolean;
  onClose: () => void;
  onSignIn?: () => void;
}

export default function UpgradeModal({ feature, open, onClose, onSignIn }: UpgradeModalProps) {
  const { user, isPro } = useAuth();

  if (!open) return null;

  const handleAction = () => {
    onClose();
    if (user) {
      fetch('/api/billing/checkout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
        .then(res => res.json())
        .then((data: any) => {
          if (data.url) {
            window.location.href = data.url;
          } else {
            alert(data.error || 'Unable to start checkout. Please try again.');
          }
        })
        .catch(() => { alert('Network error. Please try again.'); });
    } else if (onSignIn) {
      onSignIn();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-card border border-border rounded-xl p-6 max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold font-mono phosphor-text-bright">Upgrade to Pro</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          <span className="text-foreground font-medium">{feature}</span> is available on the Pro plan for $5/month.
        </p>
        <button onClick={handleAction} className="w-full inline-flex items-center justify-center h-11 rounded-md retro-btn-primary text-primary-foreground font-medium text-sm hover:brightness-110 transition-colors">
          {user ? 'Upgrade to Pro — $5/mo' : 'Sign in to upgrade'}
        </button>
        <button onClick={onClose} className="w-full mt-3 text-sm text-muted-foreground hover:text-foreground transition-colors font-mono">
          Stay on Free
        </button>
      </div>
    </div>
  );
}
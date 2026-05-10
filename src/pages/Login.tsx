import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const { sendMagicLink } = useAuth();
  const [searchParams] = useSearchParams();

  const magicError = searchParams.get('error');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = await sendMagicLink(email);
    if (result.ok) {
      setSent(true);
    } else {
      setError(result.message || 'Something went wrong. Please try again.');
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <div className="w-full max-w-sm text-center">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
          <p className="mt-2 text-sm text-muted-foreground">We sent a sign-in link to <span className="text-foreground font-medium">{email}</span></p>
          <button onClick={() => { setSent(false); setEmail(''); }} className="mt-6 text-sm text-primary hover:underline">
            Use a different email
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <a href="/"><img src="/logo-mark.svg" className="h-12 w-12 mx-auto mb-4 brightness-125" alt="FileVanish" /></a>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">Enter your email to receive a sign-in link</p>
        </div>
        {magicError === 'expired' && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center">That link has expired. Please request a new one.</div>
        )}
        {magicError === 'invalid' && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm text-center">That link is invalid. Please request a new one.</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full h-11 px-4 rounded-lg border border-border/60 bg-card/50 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 h-11 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            Send sign-in link <ArrowRight className="w-4 h-4" />
          </button>
        </form>
        {error && <p className="mt-4 text-sm text-destructive text-center">{error}</p>}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <a href="/signup" className="text-primary hover:underline">Sign up</a>
        </p>
      </div>
    </div>
  );
}
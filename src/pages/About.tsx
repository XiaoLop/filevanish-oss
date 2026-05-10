import Shell from '../components/DashboardShell';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Heart, Target, ArrowRight, EyeOff, Lock, Users } from 'lucide-react';

export default function About() {
  const navigate = useNavigate();

  return (
    <Shell>
      <div className="max-w-4xl mx-auto animate-fade-in text-left space-y-20">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/5 border border-indigo-500/10 rounded-full">
            <Heart className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-[10px] font-black tracking-[0.2em] text-indigo-500">The Mission</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-none">
            Digital Privacy in an <span className="text-indigo-500">AI World</span>
          </h1>
          <p className="text-lg text-zinc-500 font-bold tracking-tight max-w-2xl">
            Reclaiming ownership of our creative work and personal documents.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-12 border-l border-zinc-900 pl-8 md:pl-12 py-4">
          <p className="text-xl md:text-2xl text-zinc-300 leading-relaxed font-bold tracking-tight">
            We're tired of "free" services that aren't actually free. These days, when you upload a file, it's often being scanned, read, and used to train AI models without you even knowing.
          </p>
          <p className="text-xl md:text-2xl text-zinc-300 leading-relaxed font-bold tracking-tight">
            <strong className="text-white">We built FileVanish to change that.</strong> We wanted a simple, honest way to send files—one where "private" actually means private. No hidden agendas, no data mining, and no AI training. Just a tool that does exactly what it says.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-900 border border-zinc-900 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <Card 
            icon={Target} 
            title="Ownership, not access" 
            desc="Your data belongs to you. We've built FileVanish so that we couldn't read your files even if we wanted to. You're in control."
          />
          <Card 
            icon={EyeOff} 
            title="No AI training" 
            desc="Your creative work is yours alone. We don't let bots crawl your files, and we'll never use your data to train an AI."
          />
          <Card 
            icon={Lock} 
            title="Real privacy" 
            desc="We don't ask for your trust; we give you proof. Everything is encrypted right in your browser using AES-256-GCM."
          />
          <Card 
            icon={Users} 
            title="Built for humans" 
            desc="FileVanish is for the designers, developers, and creators who care about their work. Simple, secure, and professional."
          />
        </div>

        <div className="bg-zinc-900/50 rounded-[3rem] p-10 md:p-20 text-white relative overflow-hidden border border-white/5 shadow-2xl backdrop-blur-xl">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Heart className="w-64 h-64 rotate-12 text-indigo-500" />
          </div>
          <div className="relative z-10 max-w-2xl space-y-10">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-none">A simpler way to share</h2>
            <p className="text-zinc-500 text-lg md:text-xl font-bold tracking-tight">
              FileVanish is more than just a tool—it's a stand for a better internet. One where you don't have to sacrifice your privacy just to get work done.
            </p>
            <div className="flex flex-wrap gap-6 pt-4">
              <Button onClick={() => navigate('/')} className="bg-indigo-500 text-black hover:bg-indigo-400 py-8 px-10 rounded-2xl font-black tracking-widest text-xs transition-all active:scale-95 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                Start Secure Handover <ArrowRight className="ml-3 w-5 h-5" />
              </Button>
              <Button onClick={() => navigate('/app')} variant="outline" className="border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 py-8 px-10 rounded-2xl font-black tracking-widest text-xs transition-all active:scale-95">
                Explore Features
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

function Card({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="bg-black p-10 hover:bg-zinc-950 transition-all duration-500 group">
      <div className="w-12 h-12 bg-indigo-500/5 rounded-2xl flex items-center justify-center text-indigo-500 mb-8 border border-indigo-500/10 group-hover:bg-indigo-500/10 transition-colors">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-xl font-black tracking-tight text-white mb-4 leading-none">{title}</h3>
      <p className="text-sm text-zinc-500 leading-relaxed font-bold tracking-tight">{desc}</p>
    </div>
  );
}

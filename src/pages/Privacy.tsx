import Shell from '../components/DashboardShell';
import { ShieldCheck, Globe, Mail, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Privacy() {
  return (
    <Shell>
      <div className="max-w-4xl mx-auto animate-fade-in text-left space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/5 border border-indigo-500/10 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-[10px] font-black tracking-[0.2em] text-indigo-500">Privacy Protocol</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-none">
            Our <span className="text-indigo-500">Commitment</span>
          </h1>
          <p className="text-[11px] text-zinc-500 font-black tracking-[0.4em]">
            No tricks, no fine print.
          </p>
        </div>

        <div className="space-y-10 pb-20">
          <section className="bg-zinc-900/50 rounded-[3rem] p-10 md:p-16 border border-white/5 shadow-2xl relative overflow-hidden backdrop-blur-xl">
            <div className="flex items-center gap-6 mb-12 relative z-10">
              <div className="p-5 bg-black border border-zinc-800 rounded-3xl text-indigo-500 shadow-inner">
                <Globe className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-black tracking-tight text-white leading-none">Zero Collection</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
              {[
                { icon: CheckCircle2, title: "We don't log IPs", desc: "Your location and identity are your business, not ours.", color: "text-indigo-500" },
                { icon: CheckCircle2, title: "We don't use cookies", desc: "No tracking pixels, no analytics, no sessions.", color: "text-indigo-500" },
                { icon: CheckCircle2, title: "No AI Training", desc: "We never scan or read your files. Period.", color: "text-indigo-500" },
                { icon: XCircle, title: "No Accounts", desc: "We don't want your email or phone number.", color: "text-zinc-600" }
              ].map((item, i) => (
                <div key={i} className="p-8 bg-black rounded-3xl border border-zinc-800 flex items-start gap-5 hover:border-indigo-500/20 transition-all">
                  <item.icon className={cn("w-6 h-6 shrink-0", item.color)} />
                  <div>
                    <p className="text-xs font-black text-white mb-2 tracking-widest">{item.title}</p>
                    <p className="text-[11px] text-zinc-500 font-bold tracking-tight leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="bg-black p-10 rounded-[3rem] border border-zinc-800 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/5" />
            <div className="relative z-10 flex items-center gap-6">
              <div className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
                <Mail className="w-8 h-8 text-indigo-500" />
              </div>
              <div>
                <p className="text-sm font-black text-white tracking-widest">Privacy Officer</p>
                <p className="text-[10px] font-bold text-zinc-600 tracking-[0.3em] mt-2">hello@filevanish.com</p>
              </div>
            </div>
            <div className="relative z-10 text-right">
              <p className="text-[11px] font-black text-indigo-500 tracking-[0.3em] leading-relaxed">
                MATHEMATICAL PRIVACY GUARANTEED
              </p>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

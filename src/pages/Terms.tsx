import Shell from '../components/DashboardShell';
import { Scale, ShieldAlert, FileText, Mail } from 'lucide-react';

export default function Terms() {
  return (
    <Shell>
      <div className="max-w-4xl mx-auto animate-fade-in text-left space-y-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/5 border border-indigo-500/10 rounded-full">
            <Scale className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-[10px] font-black tracking-[0.2em] text-indigo-500">Legal Protocol</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-none">
            Terms of <span className="text-indigo-500">Service</span>
          </h1>
          <p className="text-[11px] text-zinc-500 font-black tracking-[0.4em]">
            Usage Protocols & Liability
          </p>
        </div>

        <div className="space-y-10 pb-20">
          <section className="bg-zinc-900/50 rounded-[3rem] p-10 md:p-16 border border-white/5 shadow-2xl relative overflow-hidden backdrop-blur-xl">
            <div className="flex items-center gap-6 mb-12">
              <div className="p-5 bg-black border border-zinc-800 rounded-3xl text-indigo-500 shadow-inner">
                <Scale className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-black tracking-tight text-white leading-none">Usage Policy</h2>
            </div>
            
            <p className="text-sm text-zinc-400 leading-relaxed font-bold tracking-tight mb-12 max-w-2xl">
              FileVanish is provided as-is. Since we use <span className="text-indigo-500">Zero-Knowledge encryption</span>, if you lose your decryption key, your files are gone forever. We physically cannot recover your data.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="p-8 bg-black rounded-3xl border border-zinc-800 flex items-start gap-5 group hover:border-indigo-500/30 transition-all">
                <FileText className="w-6 h-6 text-indigo-500 shrink-0" />
                <div>
                  <p className="text-xs font-black text-white mb-2 tracking-widest">Lawful Use</p>
                  <p className="text-[11px] text-zinc-500 font-bold tracking-tight leading-relaxed">No illegal content, malware, or destructive payloads.</p>
                </div>
              </div>
              <div className="p-8 bg-black rounded-3xl border border-zinc-800 flex items-start gap-5 group hover:border-indigo-500/30 transition-all">
                <ShieldAlert className="w-6 h-6 text-indigo-500 shrink-0" />
                <div>
                  <p className="text-xs font-black text-white mb-2 tracking-widest">User Liability</p>
                  <p className="text-[11px] text-zinc-500 font-bold tracking-tight leading-relaxed">You are the sole custodian of your cryptographic keys.</p>
                </div>
              </div>
            </div>
          </section>

          <div className="bg-black p-10 rounded-[3rem] border border-zinc-800 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/5" />
            <div className="relative z-10 flex items-center gap-6">
              <div className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
                <Mail className="w-8 h-8 text-indigo-500" />
              </div>
              <div>
                <p className="text-sm font-black text-white tracking-widest">Support & Abuse</p>
                <p className="text-[10px] font-bold text-zinc-600 tracking-[0.3em] mt-2">hello@filevanish.com</p>
              </div>
            </div>
            <div className="relative z-10 text-right">
              <p className="text-[11px] font-black text-indigo-500 tracking-[0.3em] leading-relaxed max-w-xs">
                INCLUDE THE HANDOVER ID IN ALL CORRESPONDENCE
              </p>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

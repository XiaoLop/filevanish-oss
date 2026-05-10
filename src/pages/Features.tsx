import { 
  ShieldCheck, 
  Trash2, 
  EyeOff, 
  Fingerprint, 
  Lock, 
  UserPlus, 
  Globe, 
  HardDrive,
  Check,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardShell from '../components/DashboardShell';

export default function Features() {
  const coreFeatures = [
    {
      icon: EyeOff,
      title: "Zero-Knowledge Architecture",
      desc: "Encryption happens in your browser, not on our servers. We never see your files, your filenames, or your passwords. Mathematically private.",
      stat: "100% Client-Side"
    },
    {
      icon: HardDrive,
      title: "2GB Multi-Part Handover",
      desc: "Our industrial-grade streaming engine handles archives up to 2GB with high reliability, bypassing standard cloud attachment limits.",
      stat: "2GB Limit"
    },
    {
      icon: Trash2,
      title: "Ephemeral Life Cycle",
      desc: "Set your data to self-destruct after 1 hour or use 'Burn after reading' for single-use cryptographic destruction.",
      stat: "Auto-Wipe"
    },
    {
      icon: Fingerprint,
      title: "Immutable Audit Trail",
      desc: "Every handover generates a unique SHA-256 digital fingerprint, allowing recipients to verify file integrity with bit-perfect precision.",
      stat: "SHA-256"
    },
    {
      icon: UserPlus,
      title: "Secure Inbound Channels",
      desc: "Create password-protected links for others to securely push files to you. You hold the only key to decrypt what they send.",
      stat: "Bi-Directional"
    },
    {
      icon: Globe,
      title: "Global Edge Resilience",
      desc: "Files are distributed across a global edge network, ensuring low-latency retrieval and high availability from any location.",
      stat: "Edge Native"
    }
  ];

  const comparison = [
    { feature: "Client-Side Encryption", filevanish: true, email: false, slack: false, generic: false },
    { feature: "Zero AI Data Mining", filevanish: true, email: false, slack: false, generic: false },
    { feature: "2GB+ File Support", filevanish: true, email: false, slack: false, generic: true },
    { feature: "One-Time View (Burn)", filevanish: true, email: false, slack: true, generic: true },
    { feature: "Self-Hosted Options", filevanish: true, email: false, slack: false, generic: false },
    { feature: "Custom Passphrases", filevanish: true, email: false, slack: false, generic: true },
  ];

  return (
    <DashboardShell>
      <div className="space-y-32 pb-20">
        {/* Hero Section */}
        <div className="space-y-10 animate-fade-in pt-0 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/5 border border-primary/10 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Enterprise Protocol</span>
          </div>
          <h1 className="text-5xl md:text-8xl font-mono font-bold tracking-tighter text-white uppercase leading-[0.85]">
            Industrial Grade<br />
            <span className="indigo-gradient-text">Privacy Engine</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground font-semibold max-w-3xl leading-relaxed uppercase tracking-tight">
            FileVanish isn't just a tool. It's a Zero-Knowledge protocol designed for high-stakes professional handovers.
          </p>
          <div className="flex flex-wrap gap-6">
            <Link 
              to="/" 
              className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 px-10 py-8 text-xs font-semibold uppercase tracking-widest shadow-[0_0_30px_rgba(99,102,241,0.2)] rounded-xl"
            >
              Start Secure Handover
            </Link>
            <Link 
              to="/docs?tab=security" 
              className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-border text-muted-foreground hover:text-foreground hover:bg-secondary px-10 py-8 text-xs font-semibold uppercase tracking-widest rounded-xl"
            >
              Security Protocol
            </Link>
          </div>
        </div>

        {/* The Protocol Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-hidden shadow-2xl">
          {coreFeatures.map((f, i) => (
            <div key={i} className="group p-12 glass-panel rounded-2xl hover:border-primary/20 transition-all duration-500 relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
                <span className="text-[60px] font-semibold text-white group-hover:text-primary">{i + 1}</span>
              </div>
              <f.icon className="w-10 h-10 text-white mb-8 group-hover:text-primary transition-colors" strokeWidth={1} />
              <h3 className="text-xl font-semibold uppercase tracking-tight text-white mb-4">{f.title}</h3>
              <p className="text-sm font-semibold text-zinc-500 leading-relaxed uppercase tracking-tight mb-10">
                {f.desc}
              </p>
              <div className="flex items-center gap-2.5">
                <div className="h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-[0.2em]">{f.stat}</span>
              </div>
            </div>
          ))}
        </div>

        {/* The X-Ray Section */}
        <div className="glass-panel rounded-2xl p-10 md:p-20 relative overflow-hidden border border-border/50 backdrop-blur-3xl shadow-2xl">
          <div className="absolute inset-0 opacity-10 grid-lines" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10 text-left">
              <h2 className="text-4xl md:text-6xl font-mono font-bold text-white uppercase leading-none tracking-tighter">
                The <span className="indigo-gradient-text">Zero-Knowledge</span> Advantage
              </h2>
              <div className="space-y-8">
                {[
                  { t: "Browser Isolation", d: "Files are sliced and encrypted locally before touching the network." },
                  { t: "Key Sovereignty", d: "Your decryption key never leaves your RAM. We cannot reset your password." },
                  { t: "FileVanish Storage", d: "To our servers, your data is high-entropy noise. No metadata, no previews." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="shrink-0 w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                      <Check className="w-4 h-4 text-indigo-500" strokeWidth={3} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-base font-semibold text-white uppercase tracking-widest">{item.t}</p>
                    <p className="text-xs font-semibold text-zinc-500 uppercase tracking-tight leading-relaxed">{item.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-card rounded-2xl border border-border p-10 font-mono space-y-6 shadow-2xl relative">
              <div className="absolute inset-0 bg-primary/5 rounded-2xl animate-pulse" />
              <div className="relative z-10 flex items-center justify-between text-[11px] text-muted-foreground uppercase tracking-[0.2em] mb-6">
                <span>Cryptographic Manifest</span>
                <Lock className="w-4 h-4" />
              </div>
              <div className="relative z-10 space-y-4">
                <div className="flex justify-between border-b border-border pb-4">
                  <span className="text-indigo-500 text-xs font-semibold uppercase">STATUS</span>
                  <span className="text-white text-xs font-semibold uppercase">SECURE_VAULT</span>
                </div>
                <div className="flex justify-between border-b border-border pb-4">
                  <span className="text-indigo-500 text-xs font-semibold uppercase">CIPHER</span>
                  <span className="text-white text-xs font-semibold uppercase">AES-256-GCM</span>
                </div>
                <div className="flex justify-between border-b border-border pb-4">
                  <span className="text-indigo-500 text-xs font-semibold uppercase">ENTROPY</span>
                  <span className="text-white text-xs font-semibold uppercase">MAXIMAL_BITRATE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-indigo-500 text-xs font-semibold uppercase">TRUST</span>
                  <span className="text-white text-xs font-semibold uppercase">ZERO_ACCESS</span>
                </div>
              </div>
              <div className="relative z-10 pt-6 mt-6 border-t border-border text-[10px] text-muted-foreground uppercase leading-relaxed tracking-[0.2em]">
                Local sandbox isolated. No data leaks detected. Zero-Knowledge state verified.
              </div>
            </div>
          </div>
        </div>

        {/* Comparison Section */}
        <div className="space-y-16 text-left">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-mono font-bold text-white uppercase tracking-tighter">The Protocol GAP</h2>
            <p className="text-muted-foreground font-semibold uppercase tracking-[0.2em] text-sm">How we stack up against traditional communication</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-border">
                  <th className="p-8 text-left text-[12px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Security Requirement</th>
                  <th className="p-8 text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-primary bg-primary/5 backdrop-blur-xl">FileVanish</th>
                  <th className="p-8 text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Email</th>
                  <th className="p-8 text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Slack/Teams</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row, i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-card transition-colors">
                    <td className="p-8 text-base font-semibold uppercase tracking-tight text-white">{row.feature}</td>
                    <td className="p-8 text-center bg-primary/5">
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-primary text-primary-foreground shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                        <Check className="w-5 h-5" strokeWidth={4} />
                      </div>
                    </td>
                    <td className="p-8 text-center">
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-zinc-900 text-zinc-700">
                        {row.feature === "2GB+ File Support" || row.feature === "One-Time View (Burn)" || row.feature === "Custom Passphrases" ? (
                          <span className="text-[10px] font-black uppercase opacity-20">Partial</span>
                        ) : (
                          <X className="w-5 h-5 opacity-20" strokeWidth={4} />
                        )}
                      </div>
                    </td>
                    <td className="p-8 text-center">
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-zinc-900 text-zinc-700">
                        {row.feature === "One-Time View (Burn)" ? (
                          <Check className="w-5 h-5 opacity-20" strokeWidth={4} />
                        ) : (
                          <X className="w-5 h-5 opacity-20" strokeWidth={4} />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

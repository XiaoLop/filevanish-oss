import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Rocket, 
  Shield, 
  Search, 
  Zap, 
  HelpCircle, 
  Cpu, 
  ShieldCheck, 
  Database, 
  Globe, 
  Lock, 
  Flame, 
  CheckCircle2, 
  LockKeyhole,
  Terminal,
  Clock,
  Fingerprint,
  ServerOff,
  Scale,
  Upload,
  Trash2,
  DownloadCloud,
  Activity
} from 'lucide-react';

import DashboardShell from '../components/DashboardShell';
import FAQ from '../components/FAQ';

const TABS = [
  { id: 'quick-start', label: 'Quick Start', icon: Rocket },
  { id: 'user-guide', label: 'User Guide', icon: HelpCircle },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'trust-audit', label: 'Trust Audit', icon: Fingerprint },
  { id: 'evidence', label: 'Evidence', icon: Search },
  { id: 'architecture', label: 'Architecture', icon: Cpu },
  { id: 'features', label: 'Features', icon: Zap },
];

export default function Docs() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'quick-start');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && TABS.some(t => t.id === tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  return (
    <DashboardShell>
      <div className="max-w-4xl mx-auto animate-fade-in text-left">
        <div className="space-y-4 mb-12">
          <div className="retro-badge-green">
            <ShieldCheck className="w-3 h-3" />
            <span>Security Protocols</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-mono font-bold tracking-tight text-white leading-none">
            Technical <span className="phosphor-text-bright">Docs</span>
          </h1>
          <p className="retro-label">
            Deep dive into the FileVanish architecture
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-16 p-2 bg-primary/3 rounded-md w-fit border border-primary/8 shadow-2xl backdrop-blur-xl">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-5 py-2.5 text-[10px] font-mono font-medium rounded-md transition-all duration-300 tracking-wider ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                    : 'text-muted-foreground hover:text-white hover:bg-primary/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="animate-slide-up space-y-12 pb-32">
          {activeTab === 'quick-start' && (
            <div className="grid grid-cols-1 gap-px">
              <Step number={1} title="Drop & Encrypt" icon={Zap}>
                Start by dropping your files or pasting text. Encryption begins instantly right in your browser memory — no data leaves your device yet.
              </Step>
              <Step number={2} title="Pick your security" icon={Shield}>
                Decide how you want to share. You can use a <strong>Quick Share</strong> link, or add an extra layer with a <strong>Personal Password</strong>.
              </Step>
              <Step number={3} title="Set it to self-destruct" icon={Database}>
                Choose when the files should disappear. You can set a time limit or use <strong>Burn After Reading</strong> to delete files after one view.
              </Step>
              <Step number={4} title="Share with confidence" icon={Globe}>
                Copy the link and send it. Since your decryption key stays in the URL fragment, we never even see it.
              </Step>
            </div>
          )}

          {activeTab === 'user-guide' && (
            <div className="space-y-12">
              <section className="crt-panel rounded-md p-10 md:p-16 border border-primary/12 shadow-2xl relative overflow-hidden text-left">
                
                
                <div className="flex items-center gap-6 mb-16 relative z-10">
                  <div className="p-5 bg-black/40 border border-primary/10 rounded-md phosphor-icon shadow-inner">
                    <HelpCircle className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-mono font-medium tracking-tight phosphor-text-bright leading-none">Mastering FileVanish</h2>
                    <p className="retro-label mt-3">Advanced secure data management</p>
                  </div>
                </div>

                <div className="space-y-16 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-5">
                      <h3 className="font-mono font-semibold text-base tracking-tight text-white flex items-center gap-3">
                        <Upload className="w-5 h-5 phosphor-icon" /> 1. Sending Secrets
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed font-mono tracking-tight">
                        Files are sliced and encrypted locally. Choose <strong className="phosphor-text">Quick Share</strong> or <strong className="phosphor-text">Password Protected</strong>. Data is distributed across APAC-SG edge nodes instantly.
                      </p>
                    </div>
                    <div className="space-y-5">
                      <h3 className="font-mono font-semibold text-base tracking-tight text-white flex items-center gap-3">
                        <ShieldCheck className="w-5 h-5 phosphor-icon" /> 2. The Active Vault
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed font-mono tracking-tight">
                        Use the <strong className="phosphor-text">Files</strong> dashboard to manage your shares. Server-synced vault for logged-in users, with local history fallback.
                      </p>
                    </div>
                    <div className="space-y-5">
                      <h3 className="font-mono font-semibold text-base tracking-tight text-white flex items-center gap-3">
                        <Trash2 className="w-5 h-5 text-red-500" /> 3. Force Revocation
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed font-mono tracking-tight">
                        Revoke shares instantly. One click purges the encrypted blobs from R2 storage and removes all metadata from the index.
                      </p>
                    </div>
                    <div className="space-y-5">
                      <h3 className="font-mono font-semibold text-base tracking-tight text-white flex items-center gap-3">
                        <DownloadCloud className="w-5 h-5 phosphor-icon" /> 4. Cross-Device Vault
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed font-mono tracking-tight">
                        Sign in to sync your vault across devices. Server-side storage tracks your files with authentication-protected revoke endpoints.
                      </p>
                    </div>
                  </div>

                  <div className="bg-black/40 p-10 rounded-md border border-primary/8 shadow-2xl space-y-6 relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/5 animate-pulse opacity-15" />
                    <div className="relative z-10 flex items-center gap-4">
                      <Activity className="w-6 h-6 phosphor-icon" />
                      <h3 className="text-white font-mono font-semibold text-base tracking-wider">FileVanish Audit Stream</h3>
                    </div>
                    <p className="relative z-10 text-[12px] text-muted-foreground font-mono tracking-tight leading-relaxed">
                      Track retrievals in real-time. We log the timestamp of successful accesses but never record IP addresses or user agent data. Privacy is non-negotiable.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-px flex flex-col">
              <Section title="Strict Zero-Knowledge" icon={ShieldCheck}>
                We use the <strong>Web Crypto API</strong>. Encryption happens in your browser's isolated sandbox. We never receive raw data.
              </Section>
              <Section title="AES-256-GCM" icon={Lock}>
                Industrial-grade encryption. Every share uses a unique 256-bit key and an initialization vector (IV) for perfect forward secrecy.
              </Section>
              <Section title="Digital Fingerprints" icon={CheckCircle2}>
                SHA-256 integrity verification. Recipients can verify bit-perfect file accuracy before they even decrypt.
              </Section>
            </div>
          )}

          {activeTab === 'trust-audit' && (
            <div className="space-y-12">
              <section className="crt-panel rounded-md p-10 md:p-16 border border-primary/12 shadow-2xl relative overflow-hidden text-left">
                
                
                <div className="flex items-center gap-6 mb-16 relative z-10">
                  <div className="p-5 bg-black/40 border border-primary/10 rounded-md phosphor-icon shadow-inner">
                    <Scale className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-mono font-medium tracking-tight text-white leading-none">The Trust Comparison</h2>
                    <p className="retro-label mt-3">Zero-Knowledge vs. Traditional Server-Side</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-md bg-red-500/5 border border-red-500/15 flex items-center justify-center text-red-500 font-mono font-bold text-sm">01</div>
                      <h3 className="font-mono font-bold text-base tracking-tight text-white">Traditional Cloud</h3>
                    </div>
                    <div className="bg-black/40 rounded-md p-8 border border-red-500/8 space-y-6">
                      <p className="text-xs font-mono tracking-tight text-muted-foreground leading-relaxed">The server receives your raw secret and encrypts it using its own master key.</p>
                      <p className="text-xs font-mono font-bold tracking-tight text-red-500/70 leading-relaxed">Risk: Database breaches or malicious admins can expose your secrets instantly.</p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="flex items-center gap-4">
                      <div className="retro-badge text-sm">02</div>
                      <h3 className="font-mono font-bold text-base tracking-tight text-white">FileVanish Protocol</h3>
                    </div>
                    <div className="bg-primary/3 rounded-md p-8 border border-primary/8 space-y-6 shadow-inner">
                      <p className="text-xs font-mono tracking-tight text-foreground/80 leading-relaxed">Your browser generates keys and encrypts data locally. Only noise hits the wire.</p>
                      <p className="text-xs font-mono font-bold tracking-tight phosphor-text leading-relaxed">Defense: We physically cannot read your files. Access level: null.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-16 p-10 bg-black/40 rounded-md border border-primary/8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                  <div className="absolute inset-0 bg-primary/3" />
                  <div className="relative z-10 flex items-center gap-6">
                    <div className="p-4 bg-primary/5 rounded-md border border-primary/10">
                      <ServerOff className="w-8 h-8 phosphor-icon" />
                    </div>
                    <div>
                      <p className="text-sm font-mono font-bold text-white tracking-widest">Mathematical Proof of Isolation</p>
                      <p className="retro-label mt-2">Zero trust infrastructure established</p>
                    </div>
                  </div>
                  <div className="relative z-10 text-right">
                    <p className="text-[11px] font-mono font-bold phosphor-text tracking-wider leading-relaxed">
                      "WE CAN'T LOSE WHAT WE NEVER HAD"
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'evidence' && (
            <div className="space-y-12">
              <section className="crt-panel rounded-md p-10 md:p-16 border border-primary/12 shadow-2xl relative overflow-hidden text-left">
                
                
                <div className="flex items-center gap-6 mb-12 relative z-10">
                  <div className="p-5 bg-black/40 border border-primary/10 rounded-md phosphor-icon shadow-inner">
                    <Search className="w-10 h-10" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-mono font-medium tracking-tight phosphor-text-bright leading-none">Technical Audit</h2>
                </div>
                
                <div className="space-y-20 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                    <div className="md:col-span-1 text-5xl font-mono font-bold text-white tracking-tight opacity-5">01</div>
                    <div className="md:col-span-11 space-y-6">
                      <div className="flex items-center gap-4">
                        <Terminal className="w-6 h-6 phosphor-icon" />
                        <h3 className="text-xl font-mono font-bold text-white tracking-tight leading-none">Network Payload Audit</h3>
                      </div>
                      <p className="text-sm text-muted-foreground font-mono tracking-tight leading-relaxed max-w-2xl">Open Browser DevTools (F12) and monitor the Network stream. Every byte leaving your device is high-entropy encrypted noise.</p>
                      <div className="bg-black/40 p-8 rounded-md border border-primary/8 font-mono text-[12px] phosphor-text shadow-inner">
                        <p className="opacity-40">// Outbound Cryptographic Stream</p>
                        <p>&gt; payload: "0x8f3a92...[ENCRYPTED_BLOB]"</p>
                        <p>&gt; mode: "CLIENT_SIDE_AES_256"</p>
                        <p>&gt; status: "ISOLATED_TRANSFER"</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                    <div className="md:col-span-1 text-5xl font-mono font-bold text-white tracking-tight opacity-5">02</div>
                    <div className="md:col-span-11 space-y-6">
                      <div className="flex items-center gap-4">
                        <Globe className="w-6 h-6 phosphor-icon" />
                        <h3 className="text-xl font-mono font-bold text-white tracking-tight leading-none">The URL Fragment Principle</h3>
                      </div>
                      <p className="text-sm text-muted-foreground font-mono tracking-tight leading-relaxed max-w-2xl">Decryption keys are stored in the <strong className="phosphor-text">URL Fragment (#)</strong>. Browsers never transmit this to the server. Our logs physically cannot contain your keys.</p>
                      <div className="retro-badge-green p-4 text-center text-[11px]">
                        Verified: Cryptographic isolation maintained
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="space-y-px flex flex-col">
              <Section title="Global Edge Compute" icon={Globe}>
                Built on <strong>Cloudflare Workers</strong>. Traffic is routed to the nearest regional node for minimal latency and extreme privacy isolation.
              </Section>
              
              <Section title="Industrial Chunking" icon={Database}>
                We bypass cloud memory limits by fragmenting large documents into 10MB chunks. Supports files up to <strong>2GB</strong>.
              </Section>

              <Section title="Encrypted R2" icon={Lock}>
                Fragments are persisted to <strong>Cloudflare R2</strong>. Data remains cryptographically opaque at rest. No previews, no thumbnails.
              </Section>
            </div>
          )}

          {activeTab === 'features' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-background border border-primary/8 rounded-md overflow-hidden shadow-2xl">
              <FeatureCard icon={LockKeyhole} title="Passphrase Vault">
                Auto-generated 4-word secure passphrases for ergonomic but unbreakable security.
              </FeatureCard>
              <FeatureCard icon={Flame} title="Burn After Reading">
                Data is physically purged from our storage immediately after the first successful access.
              </FeatureCard>
              <FeatureCard icon={Zap} title="Zero Waiting">
                Generate and share secure access links before the upload is even complete.
              </FeatureCard>
              <FeatureCard icon={Clock} title="Dual Expiry">
                Set hard limits based on time or successful retrieval counts. You control the lifecycle.
              </FeatureCard>
            </div>
          )}
        </div>

        <FAQ />
      </div>
    </DashboardShell>
  );
}

function Step({ number, title, icon: Icon, children }: { number: number; title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="group bg-black/40 p-10 border border-primary/6 hover:border-primary/15 transition-all duration-500 relative overflow-hidden first:rounded-t-md last:rounded-b-md">
      <div className="flex gap-8 relative z-10">
        <div className="shrink-0 space-y-4">
          <div className="w-10 h-10 rounded-md bg-primary/5 border border-primary/10 flex items-center justify-center phosphor-text font-mono font-bold text-sm group-hover:bg-primary/10 transition-colors">
            {number.toString().padStart(2, "0")}
          </div>
          <Icon className="w-6 h-6 text-muted-foreground/30 mx-auto group-hover:phosphor-icon transition-colors" />
        </div>
        <div className="space-y-3">
          <h3 className="text-xl font-mono font-bold phosphor-text-bright tracking-tight">{title}</h3>
          <p className="text-muted-foreground text-sm font-mono tracking-tight leading-relaxed max-w-xl">{children}</p>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="crt-panel p-12 first:rounded-t-md last:rounded-b-md group hover:border-primary/20 transition-all">
      <div className="flex items-center gap-6 mb-6 relative z-10">
        <div className="p-4 bg-black/40 border border-primary/8 rounded-md phosphor-icon shadow-inner group-hover:border-primary/20 transition-all">
          <Icon className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-mono font-bold phosphor-text-bright tracking-tight">{title}</h2>
      </div>
      <p className="text-muted-foreground text-base font-mono tracking-tight leading-relaxed ml-2 max-w-2xl relative z-10">{children}</p>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-black/40 p-12 hover:bg-primary/3 transition-all duration-500 group border border-primary/4">
      <Icon className="w-10 h-10 phosphor-icon mb-8 group-hover:phosphor-icon transition-all" strokeWidth={1} />
      <h3 className="text-xl font-mono font-bold phosphor-text-bright tracking-tight mb-4">{title}</h3>
      <p className="text-muted-foreground text-sm font-mono tracking-tight leading-relaxed">{children}</p>
    </div>
  );
}

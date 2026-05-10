import { Button } from '@/components/ui/button';
import { UserPlus, FileText } from 'lucide-react';

interface RequestMeta {
  id: string;
  slug: string;
  max_size_bytes?: number;
  allowed_types?: string;
  expires_at?: number;
  password_hash?: string;
  title?: string;
  requester_name?: string;
  uploads: any[];
}

interface ManageRequestStageProps {
  requestDetails: RequestMeta;
  navigate: (path: string) => void;
  fmtBytes: (n: number) => string;
}

export default function ManageRequestStage({ requestDetails, navigate, fmtBytes }: ManageRequestStageProps) {
  return (
    <div className="animate-fade-in space-y-10 max-w-2xl mx-auto text-left">
      <div className="glass-panel rounded-2xl p-10 sm:p-12 border border-border/50 shadow-2xl relative overflow-hidden">
        <div className="flex items-center gap-6 mb-10 pb-10 border-b border-border/50 section-divider relative">
          <div className="p-4 glass-panel rounded-2xl text-primary shadow-xl">
            <UserPlus className="w-8 h-8" strokeWidth={1} />
          </div>
          <div>
            <h2 className="text-2xl font-mono font-medium tracking-wide text-white/90">{requestDetails.title || 'File request'}</h2>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/60 mt-2">
              {requestDetails.requester_name ? `From: ${requestDetails.requester_name} • ` : ''}ID: {requestDetails.slug}
            </p>
          </div>
        </div>

        <div className="space-y-10">
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-background/30 p-6 rounded-2xl border border-border/50 shadow-inner">
               <p className="text-[9px] font-medium uppercase text-muted-foreground/40 tracking-[0.2em] mb-2">Max file size</p>
              <p className="text-lg font-mono text-white/80">{fmtBytes(requestDetails.max_size_bytes || 2147483648)}</p>
            </div>
            <div className="bg-background/30 p-6 rounded-2xl border border-border/50 shadow-inner">
               <p className="text-[9px] font-medium uppercase text-muted-foreground/40 tracking-[0.2em] mb-2">Expires</p>
              <p className="text-lg font-mono text-white/80">
                {requestDetails.expires_at ? new Date(requestDetails.expires_at).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'Indefinite'}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/90">Received files</h3>
              <span className="bg-accent/10 text-accent px-3 py-1 rounded-xl text-[9px] font-medium uppercase tracking-[0.2em] border border-accent/20">{requestDetails.uploads?.length || 0} Total</span>
            </div>

            <div className="space-y-4">
              {(!requestDetails.uploads || requestDetails.uploads.length === 0) ? (
                <div className="text-center py-12 bg-background/20 rounded-2xl border border-dashed border-border/50">
                  <p className="text-[11px] font-medium text-muted-foreground/30 uppercase tracking-[0.2em]">Waiting for uploads...</p>
                </div>
              ) : (
                requestDetails.uploads.map((uploadFile: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-6 glass-panel border border-border/50 rounded-2xl shadow-md hover:border-primary/30 transition-all group">
                    <div className="flex items-center gap-5 min-w-0">
                      <div className="p-3 bg-secondary/50 rounded-xl text-muted-foreground/60 group-hover:text-primary transition-colors shrink-0 shadow-sm">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white/90 truncate tracking-wide">{uploadFile.filename}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-[10px] font-medium text-muted-foreground/40 uppercase tracking-[0.2em]">
                          <span>{fmtBytes(uploadFile.size_bytes)}</span>
                          <span>•</span>
                          <span>{new Date(uploadFile.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const url = `/s/${uploadFile.id}${requestDetails.password_hash ? `?ph=${encodeURIComponent(requestDetails.password_hash)}` : ''}`;
                        window.open(url, '_blank');
                      }}
                      className="shrink-0 ml-6 text-[10px] font-medium uppercase tracking-[0.2em] text-primary hover:bg-primary/5 h-10 px-4"
                    >
                      Access file
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-8 border-t border-border/50 section-divider relative">
            <Button onClick={() => navigate('/app')} className="w-full bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground font-medium text-[11px] uppercase tracking-[0.2em] py-5 rounded-xl shadow-none transition-all">
               Back to app
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
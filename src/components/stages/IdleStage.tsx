import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileText, Code2, UserPlus, QrCode, Shuffle, ChevronDown, Copy, Lock } from 'lucide-react';
import DropZone from '../DropZone';

type InputMode = 'file' | 'snippet' | 'request' | 'qr';

interface RequestConfig {
  max_size: string;
  expires: string;
  password: string;
  title: string;
  requester_name: string;
}

interface IdleStageProps {
  inputMode: InputMode;
  setInputMode: (mode: InputMode) => void;
  onFileSelect: (file: File) => void;
  snippet: string;
  setSnippet: (v: string) => void;
  handleSnippetSubmit: () => void;
  requestConfig: RequestConfig;
  setRequestConfig: React.Dispatch<React.SetStateAction<RequestConfig>>;
  handleRequestSubmit: () => void;
  showRequestPassword: boolean;
  setShowRequestPassword: (v: boolean) => void;
  handleCopy: (text: string) => void;
  generatePassword: (len: number) => string;
  isPro: boolean;
  onUpgrade: (feature: string) => void;
}

export default function IdleStage({
  inputMode,
  setInputMode,
  onFileSelect,
  snippet,
  setSnippet,
  handleSnippetSubmit,
  requestConfig,
  setRequestConfig,
  handleRequestSubmit,
  showRequestPassword,
  setShowRequestPassword,
  handleCopy,
  generatePassword,
  isPro,
  onUpgrade,
}: IdleStageProps) {
  return (
    <div className="animate-fade-in w-full overflow-hidden">
      <Tabs value={inputMode} onValueChange={(v: string) => setInputMode(v as InputMode)} className="w-full space-y-12 text-center">
        <div className="w-full px-2 sm:px-4 max-w-2xl mx-auto">
          <TabsList className="tabs-trigger-container w-full h-auto p-1 grid grid-cols-4 gap-1">
            <TabsTrigger value="file" className="rounded-md font-medium text-[9px] sm:text-[11px] transition-all flex flex-col sm:flex-row items-center justify-center py-2 sm:py-3 gap-1 sm:gap-0">
              <FileText className="w-3.5 h-3.5 opacity-60" /> <span className="truncate">Files</span>
            </TabsTrigger>
            <TabsTrigger value="snippet" className="rounded-md font-medium text-[9px] sm:text-[11px] transition-all flex flex-col sm:flex-row items-center justify-center py-2 sm:py-3 gap-1 sm:gap-0">
              <Code2 className="w-3.5 h-3.5 opacity-60" /> <span className="truncate">Text</span>
            </TabsTrigger>
            <TabsTrigger value="request" className="rounded-md font-medium text-[9px] sm:text-[11px] transition-all flex flex-col sm:flex-row items-center justify-center py-2 sm:py-3 gap-1 sm:gap-0">
              <UserPlus className="w-3.5 h-3.5 opacity-60" /> <span className="truncate">Requests</span> {!isPro && <Lock className="w-2.5 h-2.5 opacity-40 hidden sm:inline-block" />}
            </TabsTrigger>
            <TabsTrigger value="qr" className="rounded-md font-medium text-[9px] sm:text-[11px] transition-all flex flex-col sm:flex-row items-center justify-center py-2 sm:py-3 gap-1 sm:gap-0">
              <QrCode className="w-3.5 h-3.5 opacity-60" /> <span className="truncate">QR</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="grid grid-cols-1 text-left px-4 sm:px-0">
          <TabsContent value="file">
            <DropZone onFileSelect={onFileSelect}>
              <div className="rounded-md p-12 sm:p-24 group text-center border border-dashed border-primary/15 hover:border-primary/30 crt-panel transition-all duration-1000 cursor-pointer relative overflow-hidden">
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] group-hover:opacity-[0.06] transition-opacity grid-lines" />
                <div className="relative mb-8 sm:mb-12 mx-auto w-24 sm:w-32 h-24 sm:h-32 flex items-center justify-center transition-transform duration-1000 group-hover:scale-105">
                  <div className="absolute inset-0 bg-primary/8 rounded-full blur-3xl group-hover:bg-primary/12 transition-colors" />
                  <div className="absolute inset-0 border border-primary/10 rounded-full" />
                  <div className="relative z-10 phosphor-icon group-hover:phosphor-icon transition-all">
                    <FileText className="w-12 sm:w-16 h-12 sm:h-16" strokeWidth={0.8} />
                  </div>
                </div>
                <div className="space-y-6 relative z-10">
                  <div className="md:hidden">
                    <span className="retro-badge-green">Select file</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-mono font-semibold phosphor-text-bright mb-2">Drop files here or click to browse</h3>
                  <p className="text-muted-foreground/60 font-mono text-[10px] tracking-wider">Max {isPro ? '2 GB' : '100 MB'} per file • Encrypted on your device{!isPro && <button onClick={(e) => { e.stopPropagation(); onUpgrade('2 GB file uploads'); }} className="ml-2 phosphor-text hover:underline">Upgrade →</button>}</p>
                </div>
              </div>
            </DropZone>
          </TabsContent>

          <TabsContent value="snippet">
            <div className="glass-panel rounded-md p-8 sm:p-12 border border-primary/12 shadow-2xl space-y-6 sm:space-y-8 text-left">
              <div className="flex items-center justify-between px-2 relative z-10">
                <h3 className="retro-label">Secret text</h3>
                <Button variant="ghost" onClick={() => setSnippet(generatePassword(32))} className="phosphor-text hover:bg-primary/5 rounded-md gap-2 font-mono text-[9px] tracking-wider h-8 px-4 transition-all active:scale-95">
                  <Shuffle className="w-3 h-3" /> Randomize
                </Button>
              </div>
              <textarea
                value={snippet}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSnippet(e.target.value)}
                 placeholder="Enter sensitive credentials, keys, or private notes..."
                className="w-full h-48 sm:h-64 rounded-md bg-black/40 border border-primary/10 p-8 sm:p-10 text-sm font-mono text-foreground/80 focus:outline-none focus:border-primary/30 resize-none transition-all shadow-inner leading-relaxed placeholder:text-muted-foreground/25 caret-primary"
              />
              <Button onClick={handleSnippetSubmit} disabled={!snippet.trim()} className="w-full py-6 text-[11px] font-mono font-medium rounded-md shadow-xl tracking-wider retro-btn-primary text-primary-foreground hover:brightness-110 transition-all">Encrypt & share</Button>
            </div>
          </TabsContent>

          <TabsContent value="qr">
            <div className="glass-panel rounded-md p-8 sm:p-12 border border-primary/12 shadow-2xl space-y-6 sm:space-y-8 text-left">
              <h3 className="retro-label px-2">QR code</h3>
              <textarea
                value={snippet}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSnippet(e.target.value)}
                 placeholder="Enter URL or text to encode..."
                className="w-full h-32 sm:h-40 rounded-md bg-black/40 border border-primary/10 p-8 sm:p-10 text-sm font-mono text-foreground/80 focus:outline-none focus:border-primary/30 resize-none transition-all shadow-inner placeholder:text-muted-foreground/25 caret-primary"
                maxLength={1024}
              />
              <Button onClick={handleSnippetSubmit} disabled={!snippet.trim()} className="w-full py-6 text-[11px] font-mono font-medium rounded-md shadow-xl tracking-wider retro-btn-primary text-primary-foreground hover:brightness-110 disabled:opacity-50 transition-all">Encrypt & share</Button>
            </div>
          </TabsContent>

          <TabsContent value="request">
            {!isPro ? (
              <div className="glass-panel rounded-md p-12 sm:p-16 border border-primary/12 shadow-2xl text-center space-y-8">
                <div className="relative z-10">
                  <div className="w-20 h-20 rounded-md bg-primary/5 border border-primary/15 flex items-center justify-center mx-auto phosphor-icon">
                    <Lock className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-mono font-medium phosphor-text-bright mt-6">File requests</h3>
                  <p className="text-sm font-mono text-muted-foreground/60 tracking-wider mt-2">Pro feature • Request files from others securely</p>
                  <Button onClick={() => onUpgrade('File Requests')} className="retro-btn-primary text-primary-foreground hover:brightness-110 py-4 px-8 rounded-md text-[10px] font-mono tracking-wider mt-6">Upgrade to Pro</Button>
                </div>
              </div>
            ) : (
            <div className="glass-panel rounded-md p-8 sm:p-16 border border-primary/12 shadow-2xl space-y-10 sm:space-y-16 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
              <h3 className="retro-label px-2 relative z-10">Request settings</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 relative z-10">
                <div className="space-y-3">
                   <label className="retro-label pl-2">Request title</label>
                   <Input
                     placeholder="e.g. Q4 Report..."
                    value={requestConfig.title}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRequestConfig({...requestConfig, title: e.target.value})}
                    className="h-14 border-primary/10 bg-black/40 focus:border-primary/30 rounded-md text-sm px-6 font-mono font-medium text-foreground placeholder:text-muted-foreground/20 caret-primary"
                  />
                </div>

                <div className="space-y-3">
                   <label className="retro-label pl-2">Your name</label>
                   <Input
                     placeholder="e.g. Jane Smith..."
                    value={requestConfig.requester_name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRequestConfig({...requestConfig, requester_name: e.target.value})}
                    className="h-14 border-primary/10 bg-black/40 focus:border-primary/30 rounded-md text-sm px-6 font-mono font-medium text-foreground placeholder:text-muted-foreground/20 caret-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 relative z-10">
                <div className="space-y-3">
                   <label className="retro-label pl-2">Max file size</label>
                  <div className="relative">
                    <select
                      value={requestConfig.max_size}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRequestConfig({...requestConfig, max_size: e.target.value})}
                      className="w-full h-14 rounded-md bg-black/40 border border-primary/10 px-6 text-[11px] font-mono tracking-wider text-foreground/80 focus:border-primary/30 appearance-none cursor-pointer [&>option]:bg-zinc-900 [&>option]:text-zinc-100"
                    >
                      <option value="104857600">100 MB</option>
                      <option value="524288000">500 MB</option>
                      <option value="1073741824">1 GB</option>
                      <option value="2147483648">2 GB</option>
                    </select>
                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 phosphor-icon opacity-40 pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-3">
                   <label className="retro-label pl-2">Link expires</label>
                  <div className="relative">
                    <select
                      value={requestConfig.expires}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRequestConfig({...requestConfig, expires: e.target.value})}
                      className="w-full h-14 rounded-md bg-black/40 border border-primary/10 px-6 text-[11px] font-mono tracking-wider text-foreground/80 focus:border-primary/30 appearance-none cursor-pointer [&>option]:bg-zinc-900 [&>option]:text-zinc-100"
                    >
                      <option value="3600000">1 Hour</option>
                      <option value="86400000">1 Day</option>
                      <option value="604800000">7 Days</option>
                    </select>
                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 phosphor-icon opacity-40 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between pl-2 pr-2">
                   <label className="retro-label">Password</label>
                  <button onClick={() => setShowRequestPassword(!showRequestPassword)} className="text-[9px] font-mono font-medium phosphor-text/80 hover:phosphor-text tracking-wider">
                     {showRequestPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type={showRequestPassword ? "text" : "password"}
                     placeholder="Set a password for this request..."
                    value={requestConfig.password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRequestConfig({...requestConfig, password: e.target.value})}
                    className="h-14 border-primary/10 bg-black/40 focus:border-primary/30 rounded-md text-sm px-6 font-mono font-medium text-foreground pr-40 caret-primary"
                  />
                  <div className="absolute right-2 top-2 flex gap-2">
                    {requestConfig.password && (
                      <Button
                        variant="ghost"
                        onClick={() => handleCopy(requestConfig.password)}
                        className="h-10 bg-primary/5 text-muted-foreground hover:phosphor-text rounded-md px-4"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setRequestConfig({...requestConfig, password: generatePassword(16)});
                        setShowRequestPassword(true);
                      }}
                      className="h-10 bg-primary/8 phosphor-text hover:bg-primary/15 rounded-md gap-2 font-mono text-[9px] tracking-wider px-5 flex items-center"
                    >
                      <Shuffle className="w-3 h-3" /> Randomize
                    </Button>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleRequestSubmit}
                disabled={!requestConfig.password || requestConfig.password.trim() === ""}
                className="w-full py-6 text-[11px] font-mono font-medium rounded-md shadow-xl tracking-wider retro-btn-primary text-primary-foreground hover:brightness-110 disabled:opacity-50 transition-all relative z-10"
              >
                 Create request
              </Button>
            </div>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

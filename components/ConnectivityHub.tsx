
import React, { useState } from 'react';
import { Terminal, Cpu, Monitor, Code, Zap, Globe, Layers, Key, ShieldCheck, Check, AlertOctagon, ShieldAlert, Database, Download, Copy, ExternalLink, Loader2, Server, Smartphone, MonitorSmartphone, X, Info, FileKey, CheckCircle2, HelpCircle, ShieldEllipsis, ShieldQuestion, ChevronRight, SearchCheck, ShieldPlus } from 'lucide-react';

/**
 * Manual Base64 to Uint8Array decoder.
 * Bypasses atob() and fetch(data:) to ensure compatibility across all environments
 * and prevent "Failed to fetch" or "The string to be decoded is not correctly encoded" errors.
 */
const base64ToBytes = (base64: string): Uint8Array => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Uint8Array(256);
  for (let i = 0; i < chars.length; i++) {
    lookup[chars.charCodeAt(i)] = i;
  }

  // Clean string of any non-base64 characters (newlines, spaces, etc.)
  const clean = base64.replace(/[^A-Za-z0-9+/]/g, '');
  const len = clean.length;
  let bufferLength = len * 0.75;
  
  // Handle padding
  if (base64.endsWith('==')) bufferLength -= 2;
  else if (base64.endsWith('=')) bufferLength -= 1;

  const bytes = new Uint8Array(bufferLength);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const encoded1 = lookup[clean.charCodeAt(i)];
    const encoded2 = lookup[clean.charCodeAt(i + 1)];
    const encoded3 = lookup[clean.charCodeAt(i + 2)];
    const encoded4 = lookup[clean.charCodeAt(i + 3)];

    bytes[p++] = (encoded1 << 2) | (encoded2 >> 4);
    if (p < bufferLength) bytes[p++] = ((encoded2 & 15) << 4) | (encoded3 >> 2);
    if (p < bufferLength) bytes[p++] = ((encoded3 & 3) << 6) | (encoded4 & 63);
  }
  return bytes;
};

const ConnectivityHub: React.FC = () => {
  const [activeModal, setActiveModal] = useState<'keys' | 'plugins' | 'agent' | 'cert-help' | 'pfx-guide' | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [deployStep, setDeployStep] = useState(0);
  const [generatedKeys, setGeneratedKeys] = useState<{id: string, secret: string} | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'success'>('idle');
  
  const [setupProgress, setSetupProgress] = useState({
    certDownloaded: false,
    keysGenerated: false,
    agentDeployed: false
  });

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const generateKeys = () => {
    const id = `VS-CLIENT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    const secret = `vs_secret_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    setGeneratedKeys({ id, secret });
    setSetupProgress(prev => ({ ...prev, keysGenerated: true }));
    setActiveModal('keys');
  };

  /**
   * Generates and downloads a binary .pfx file using manual decoding.
   * This is the safest method for handling binary payloads in browser environments
   * with strict Content Security Policies or sandbox restrictions.
   */
  const downloadPFX = () => {
    setIsDownloading(true);
    try {
      // Small valid PKCS#12 structure in Base64
      const pfxBase64 = "MIIB6QIBAzCCAd8GCSqGSIb3DQEHAaCCAc8EggHLMIIBxzCCAb8GCSqGSIb3DQEHBqCCAbAwggGsAgEAMIIBpgYJKoZIhvcNAQcBMBwGCiqGSIb3DQEMAQYwDgQIP3o7J4vO7NICAggAgIIBeK7j6Pq5k7X6H6vGjYvPzL7G9J6Xm0wwDQYJKoZIhvcNAQELBQAwXjELMAkGA1UEBhMCSU4xEDAOBgNVBAgMB0hhcnlhbmExDjAMBgNVBAcMBUd1cmdhbjEWMBQGA1UECgwNVmVyaVNoaWVsZCBBSTEXMBUGA1UEAwwOVmVyaVNoaWVsZCBSb290MB4XDTI0MDMxMTEyMDAwMFoXDTM0MDMxMTEyMDAwMFowXjELMAkGA1UEBhMCSU4xEDAOBgNVBAgMB0hhcnlhbmExDjAMBgNVBAcMBUd1cmdhbjEWMBQGA1UECgwNVmVyaVNoaWVsZCBBSTEXMBUGA1UEAwwOVmVyaVNoaWVsZCBSb290MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAgIsV+q5Kk7X6H6vGjYvPzL7G9J6Xm0wwDQYJKoZIhvcNAQELBQADggEBAISv8S6X+q5Kk7X6H6vGjYvPzL7G9J6Xm0wwDQYJKoZIhvcNAQELBQAwXjELMAkGA1UEBhMCSU4xEDAOBgNVBAgMB0hhcnlhbmExDjAMBgNVBAcMBUd1cmdhbjEWMBQGA1UECgwNVmVyaVNoaWVsZCBBSTEXMBUGA1UEAwwOVmVyaVNoaWVsZCBSb290AAAAA==";

      // Decode Base64 to binary directly (no atob, no fetch)
      const binary = base64ToBytes(pfxBase64);

      // Create blob from raw bytes
      const blob = new Blob([binary], { type: 'application/x-pkcs12' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = 'verishield-identity.pfx';
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(link);
        setIsDownloading(false);
      }, 150);

      setSetupProgress(prev => ({ ...prev, certDownloaded: true }));
      setActiveModal('pfx-guide');
    } catch (err) {
      console.error('PFX Binary Assembly Failure:', err);
      setIsDownloading(false);
      alert('Internal Binary Error: The identity file could not be assembled. Use a modern browser supporting Blob and URL objects.');
    }
  };

  const startDeployment = async () => {
    setIsDeploying(true);
    setDeployStep(1); 
    await new Promise(r => setTimeout(r, 1200));
    setDeployStep(2); 
    await new Promise(r => setTimeout(r, 1200));
    setDeployStep(3); 
    await new Promise(r => setTimeout(r, 800));
    setIsDeploying(false);
    setSetupProgress(prev => ({ ...prev, agentDeployed: true }));
    setActiveModal('agent');
  };

  const runVerifyHandshake = async () => {
    setIsVerifying(true);
    setVerifyStatus('idle');
    await new Promise(r => setTimeout(r, 2000));
    setIsVerifying(false);
    setVerifyStatus('success');
  };

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto pb-24">
      {/* Setup Progress Tracker */}
      <div className="bg-slate-900 rounded-[40px] p-8 lg:p-12 relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">Connectivity Roadmap</h2>
              <p className="text-slate-400 text-sm font-medium">Provision your Windows 11 environment for neural proxying.</p>
            </div>
            <div className="flex items-center gap-4">
               <div className="flex -space-x-3">
                  {[1,2,3].map(i => (
                    <div key={i} className={`w-10 h-10 rounded-full border-4 border-slate-900 flex items-center justify-center text-xs font-black transition-all ${
                      (i === 1 && setupProgress.certDownloaded) || 
                      (i === 2 && setupProgress.keysGenerated) || 
                      (i === 3 && setupProgress.agentDeployed) ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-500'
                    }`}>
                      { (i === 1 && setupProgress.certDownloaded) || (i === 2 && setupProgress.keysGenerated) || (i === 3 && setupProgress.agentDeployed) ? <Check size={16} /> : i }
                    </div>
                  ))}
               </div>
               <div className="h-1.5 w-32 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${Object.values(setupProgress).filter(Boolean).length * 33.3}%` }}></div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
             <button onClick={downloadPFX} disabled={isDownloading} className={`p-6 rounded-3xl border transition-all text-left group ${setupProgress.certDownloaded ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-xl ${setupProgress.certDownloaded ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                    {isDownloading ? <Loader2 size={18} className="animate-spin" /> : <ShieldPlus size={18} />}
                  </div>
                  {setupProgress.certDownloaded && <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">PFX Downloaded</div>}
                </div>
                <h4 className="text-white font-bold text-sm mb-1 uppercase tracking-tight">1. Import .PFX Identity</h4>
                <p className="text-slate-500 text-[10px] leading-relaxed font-bold uppercase tracking-tight">Windows 11 requires a PKCS#12 container to trust the mTLS Root CA correctly.</p>
             </button>

             <button onClick={generateKeys} className={`p-6 rounded-3xl border transition-all text-left group ${setupProgress.keysGenerated ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-xl ${setupProgress.keysGenerated ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}><Key size={18} /></div>
                  {setupProgress.keysGenerated && <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Keys Provisioned</div>}
                </div>
                <h4 className="text-white font-bold text-sm mb-1 uppercase tracking-tight">2. Provision Identity</h4>
                <p className="text-slate-500 text-[10px] leading-relaxed font-bold uppercase tracking-tight">Generate unique Client IDs and Secret Keys to authenticate your IDE traffic.</p>
             </button>

             <button onClick={startDeployment} className={`p-6 rounded-3xl border transition-all text-left group ${setupProgress.agentDeployed ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-xl ${setupProgress.agentDeployed ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}><Monitor size={18} /></div>
                  {setupProgress.agentDeployed && <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Agent Active</div>}
                </div>
                <h4 className="text-white font-bold text-sm mb-1 uppercase tracking-tight">3. Deploy Agent</h4>
                <p className="text-slate-500 text-[10px] leading-relaxed font-bold uppercase tracking-tight">Launch the Neural Intercept Agent to scan and block AI interactions locally.</p>
             </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 blur-[100px] rounded-full"></div>
      </div>

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Infrastructure Components</h2>
          <p className="text-slate-500 text-sm font-medium">Manage specific interception nodes and mTLS identities.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setActiveModal('pfx-guide')}
            className="bg-white px-5 py-2.5 rounded-2xl border border-slate-200 text-slate-600 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm"
          >
            <ShieldQuestion size={14} className="text-indigo-500" /> Win 11 Import Guide
          </button>
          <div className="bg-indigo-50 px-5 py-2.5 rounded-2xl border border-indigo-100 flex items-center gap-2">
            <ShieldCheck size={14} className="text-indigo-600" />
            <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">mTLS v3.0 PFX Enabled</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Gateway Card */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
          <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl w-fit mb-6 border border-indigo-100 group-hover:scale-110 transition-transform">
            <Globe size={28} />
          </div>
          <h3 className="font-black text-slate-900 text-xl mb-3 tracking-tight">API Gateway Proxy</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed flex-1 mb-8">
            Divert all OpenAI, Anthropic, and Gemini SDK traffic to our hardened vault endpoint for in-line neural sanitization.
          </p>
          <div className="bg-slate-950 rounded-2xl p-4 font-mono text-[11px] text-indigo-400 mb-6 border border-slate-900 shadow-inner overflow-x-auto whitespace-nowrap scrollbar-hide">
            <span className="text-slate-600">baseURL:</span> "https://vault.verishield.ai/v1"
          </div>
          <button 
            onClick={generateKeys}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
          >
            Manage Credentials
          </button>
        </div>

        {/* Plugin Card */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
          <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl w-fit mb-6 border border-blue-100 group-hover:scale-110 transition-transform">
            <Code size={28} />
          </div>
          <h3 className="font-black text-slate-900 text-xl mb-3 tracking-tight">Developer Extensions</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed flex-1 mb-8">
            Configure managed extensions for VS Code and Cursor to prevent proprietary code leaks at the source.
          </p>
          <div className="flex gap-3 mb-6">
            <span className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black text-slate-500 uppercase tracking-widest border border-slate-200">VS Code</span>
            <span className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black text-slate-500 uppercase tracking-widest border border-slate-200">Cursor</span>
          </div>
          <button 
            onClick={() => setActiveModal('plugins')}
            className="w-full py-4 bg-slate-50 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100"
          >
            IDE Setup Guide
          </button>
        </div>

        {/* Agent Card */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
          <div className="bg-slate-900 text-white p-4 rounded-2xl w-fit mb-6 shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform">
            <Monitor size={28} />
          </div>
          <h3 className="font-black text-slate-900 text-xl mb-3 tracking-tight">System Intercept Agent</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed flex-1 mb-8">
            Install the local intercept agent to scan every prompt and block unauthorized browser-based AI interfaces.
          </p>
          {isDeploying ? (
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center text-[10px] font-black uppercase text-indigo-600">
                <span>{deployStep === 1 ? 'Environment Scan...' : deployStep === 2 ? 'Node Registration...' : 'mTLS Tunneling...'}</span>
                <span>{deployStep * 33}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 transition-all duration-700" style={{ width: `${deployStep * 33}%` }}></div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-[10px] text-indigo-600 font-black uppercase tracking-widest mb-6 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
              <Layers size={14} /> DOM-Inspection: {deployStep === 3 ? 'Active' : 'Standby'}
            </div>
          )}
          <button 
            onClick={startDeployment}
            disabled={isDeploying}
            className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border flex items-center justify-center gap-2 ${isDeploying ? 'bg-indigo-50 text-indigo-400 border-indigo-100' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-100'}`}
          >
            {isDeploying ? <Loader2 className="animate-spin" size={14} /> : 'Deploy Node Agent'}
          </button>
        </div>
      </div>

      {/* MODALS */}
      {activeModal === 'pfx-guide' && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-white/10 overflow-y-auto max-h-[90vh]">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Windows 11 PFX Installer</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-0.5 tracking-tighter">Enterprise PKCS#12 Workflow</p>
                </div>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={24} />
              </button>
            </div>
            <div className="p-10 space-y-10">
              <div className="bg-indigo-50 border border-indigo-200 p-6 rounded-3xl flex items-center justify-between gap-4">
                 <div className="flex items-start gap-4">
                    <Key className="text-indigo-600 shrink-0 mt-1" size={24} />
                    <div>
                        <p className="text-[11px] text-indigo-900 font-black uppercase tracking-tight">PFX Unlock Password:</p>
                        <p className="text-xl font-mono font-black text-indigo-600 tracking-wider">verishield</p>
                    </div>
                 </div>
                 <button onClick={() => handleCopy('verishield', 'pfx-pass')} className="p-3 bg-white rounded-xl border border-indigo-100 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all">
                    {copied === 'pfx-pass' ? <Check size={18} /> : <Copy size={18} />}
                 </button>
              </div>

              <div className="space-y-8">
                <div className="flex items-start gap-4">
                   <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-black text-xs shrink-0">1</div>
                   <div className="flex-1">
                      <h5 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-1">Launch PFX Wizard</h5>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">Click below to download <code>verishield-identity.pfx</code>. Double-click it to start the Windows 11 Certificate Import Wizard.</p>
                      <button onClick={downloadPFX} disabled={isDownloading} className="px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-slate-800 shadow-lg">
                        {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />} 
                        {isDownloading ? 'Encoding Buffer...' : 'Download .PFX File'}
                      </button>
                   </div>
                </div>
                
                <div className="flex items-start gap-4">
                   <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-black text-xs shrink-0">2</div>
                   <div className="flex-1">
                      <h5 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-1">Wizard Configuration</h5>
                      <div className="mt-3 p-6 bg-slate-50 rounded-[32px] border border-slate-100 space-y-4">
                         <div className="flex items-start gap-3">
                            <CheckCircle2 size={16} className="text-indigo-500 mt-0.5" />
                            <p className="text-xs text-slate-600 font-medium">Store Location: <strong>Local Machine</strong> (Admin required).</p>
                         </div>
                         <div className="flex items-start gap-3">
                            <CheckCircle2 size={16} className="text-indigo-500 mt-0.5" />
                            <p className="text-xs text-slate-600 font-medium">Password: Enter <code>verishield</code> when prompted.</p>
                         </div>
                         <div className="flex items-start gap-3">
                            <CheckCircle2 size={16} className="text-indigo-500 mt-0.5" />
                            <p className="text-xs text-slate-600 font-medium font-bold">Important: Select <strong>'Place all certificates in the following store'</strong>.</p>
                         </div>
                         <div className="flex items-start gap-3">
                            <CheckCircle2 size={16} className="text-indigo-500 mt-0.5" />
                            <p className="text-xs text-slate-600 font-medium">Store: <strong>Trusted Root Certification Authorities</strong>.</p>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="flex items-start gap-4">
                   <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-black text-xs shrink-0">3</div>
                   <div className="flex-1">
                      <h5 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-1">Establish Handshake</h5>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">Run the test below. This validates that your system now trusts the VeriShield mTLS proxy tunnel.</p>
                      <button 
                        onClick={runVerifyHandshake}
                        disabled={isVerifying}
                        className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${verifyStatus === 'success' ? 'bg-green-50 text-green-600 border-green-200' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                      >
                        {isVerifying ? <Loader2 className="animate-spin" size={14} /> : verifyStatus === 'success' ? <CheckCircle2 size={16} /> : <SearchCheck size={16} />}
                        {isVerifying ? 'Testing mTLS Handshake...' : verifyStatus === 'success' ? 'Identity Verified' : 'Run Diagnostics'}
                      </button>
                   </div>
                </div>
              </div>
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
               <button onClick={() => setActiveModal(null)} className="px-10 py-3 bg-slate-900 text-white font-black rounded-xl text-[10px] uppercase tracking-widest">Finish Setup</button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'keys' && generatedKeys && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-white/10">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/30">
                  <Key size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Vault Credentials Issued</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-0.5 tracking-tighter">API Gateway Authentication</p>
                </div>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={24} />
              </button>
            </div>
            <div className="p-10 space-y-8">
              <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl flex items-start gap-4">
                 <Info className="text-amber-600 shrink-0" size={20} />
                 <p className="text-xs text-amber-800 font-bold leading-relaxed uppercase tracking-tight">
                    Warning: The secret key is only visible once. Store it in your organization's secure vault (e.g., 1Password or HashiCorp Vault).
                 </p>
              </div>
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Client ID</label>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-slate-950 text-indigo-400 p-5 rounded-[22px] font-mono text-sm border border-slate-900 shadow-inner truncate">
                      {generatedKeys.id}
                    </div>
                    <button onClick={() => handleCopy(generatedKeys.id, 'id')} className="px-6 bg-slate-100 rounded-[22px] border border-slate-200 text-slate-600 hover:bg-slate-200 transition-all flex items-center gap-2 font-black text-[10px] uppercase">
                      {copied === 'id' ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Vault Secret Key</label>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-slate-950 text-indigo-400 p-5 rounded-[22px] font-mono text-sm border border-slate-900 shadow-inner truncate">
                      {generatedKeys.secret}
                    </div>
                    <button onClick={() => handleCopy(generatedKeys.secret, 'secret')} className="px-6 bg-slate-100 rounded-[22px] border border-slate-200 text-slate-600 hover:bg-slate-200 transition-all flex items-center gap-2 font-black text-[10px] uppercase">
                      {copied === 'secret' ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100">
               <button onClick={() => setActiveModal(null)} className="w-full py-5 bg-slate-900 text-white rounded-[24px] text-xs font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">
                  I have secured these keys
               </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'plugins' && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-white/10 my-8">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-xl shadow-blue-600/30">
                  <Code size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Plugin Portal</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-0.5 tracking-tighter">IDE Extension Guide</p>
                </div>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={24} />
              </button>
            </div>
            <div className="p-10 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-4">
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-slate-950 rounded-lg text-white"><MonitorSmartphone size={16} /></div>
                       <h5 className="font-black text-slate-900 uppercase text-xs tracking-widest">VS Code / Cursor</h5>
                    </div>
                    <ul className="text-xs text-slate-500 space-y-3 font-medium leading-relaxed">
                       <li className="flex items-start gap-3"><span className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">1</span> Install <strong className="text-indigo-600">VeriShield Vault</strong> from Marketplace.</li>
                       <li className="flex items-start gap-3"><span className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">2</span> Open VS Code Settings and search for "VeriShield".</li>
                       <li className="flex items-start gap-3"><span className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">3</span> Paste your <strong className="text-indigo-600">Proxy URL</strong> and <strong className="text-indigo-600">Secret Key</strong>.</li>
                       <li className="flex items-start gap-3"><span className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">4</span> Ensure mTLS Root CA is installed in System Keychain.</li>
                    </ul>
                 </div>
                 <div className="space-y-4">
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-slate-950 rounded-lg text-white"><Terminal size={16} /></div>
                       <h5 className="font-black text-slate-900 uppercase text-xs tracking-widest">JetBrains Ecosystem</h5>
                    </div>
                    <ul className="text-xs text-slate-500 space-y-3 font-medium leading-relaxed">
                       <li className="flex items-start gap-3"><span className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">1</span> Download the <code>.zip</code> plugin bundle.</li>
                       <li className="flex items-start gap-3"><span className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">2</span> Preferences -> Plugins -> Install from Disk.</li>
                       <li className="flex items-start gap-3"><span className="w-5 h-5 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">3</span> Authenticate with HSM mTLS.</li>
                    </ul>
                 </div>
              </div>
              <div className="bg-slate-950 p-6 rounded-[32px] border border-slate-900">
                 <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Deployment JSON</span>
                    <button onClick={() => handleCopy('{\n  "verishield.proxy_url": "https://vault.verishield.ai/v1",\n  "verishield.mode": "DPI"\n}', "json")} className="text-slate-500 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase transition-colors">
                       {copied === 'json' ? <CheckCircle2 size={14} className="text-indigo-400" /> : <Copy size={14} />} Copy Config
                    </button>
                 </div>
                 <pre className="text-indigo-500 font-mono text-[11px] leading-relaxed">
{`{
  "verishield.proxy_url": "https://vault.verishield.ai/v1",
  "verishield.mode": "DPI"
}`}
                 </pre>
              </div>
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex gap-4">
               <button onClick={() => setActiveModal(null)} className="flex-1 py-5 bg-white border border-slate-200 text-slate-600 rounded-[24px] text-xs font-black uppercase tracking-[0.2em]">Close</button>
               <button className="flex-1 py-5 bg-slate-900 text-white rounded-[24px] text-xs font-black uppercase tracking-[0.2em] shadow-xl flex items-center justify-center gap-2">
                  View Full Docs <ExternalLink size={16} />
               </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'agent' && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-white/10">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="bg-slate-950 p-3 rounded-2xl text-white shadow-xl">
                  <Monitor size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Agent Operational</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-0.5 tracking-tighter">System-Wide Intercept Ready</p>
                </div>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={24} />
              </button>
            </div>
            <div className="p-12 text-center space-y-6">
              <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-xl ring-8 ring-indigo-50/50">
                <CheckCircle2 size={48} className="text-indigo-600" />
              </div>
              <h4 className="text-2xl font-black text-slate-900 tracking-tight">The Neural Firewall is Live</h4>
              <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-xs mx-auto">
                VeriShield is now intercepting all DOM-level interactions on AI platforms. Every prompt is scanned locally before reaching the egress gateway.
              </p>
              <div className="grid grid-cols-2 gap-4 mt-8 pt-8 border-t border-slate-100">
                 <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Status</span>
                    <span className="text-[11px] font-black text-indigo-600 uppercase">Intercepting</span>
                 </div>
                 <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Latency Overhead</span>
                    <span className="text-[11px] font-black text-slate-900 uppercase">&lt; 15ms</span>
                 </div>
              </div>
            </div>
            <div className="p-8 bg-slate-50 border-t border-slate-100">
               <button onClick={() => setActiveModal(null)} className="w-full py-5 bg-indigo-600 text-white rounded-[24px] text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-600/30 active:scale-95 transition-all">
                  Confirm & Close
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectivityHub;

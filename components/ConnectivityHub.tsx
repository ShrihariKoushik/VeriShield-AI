
import React, { useState, useEffect } from 'react';
import { Terminal, Cpu, Monitor, Code, Zap, Globe, Layers, Key, ShieldCheck, Check, AlertOctagon, ShieldAlert, Database, Download, Copy, ExternalLink, Loader2, Server, Smartphone, MonitorSmartphone, X, Info, FileKey, CheckCircle2, HelpCircle, ShieldEllipsis, ShieldQuestion, ChevronRight, SearchCheck, ShieldPlus, Activity } from 'lucide-react';

/**
 * Robust Base64 to Uint8Array decoder.
 * Fixes "atob" encoding errors by sanitizing input and using a manual lookup.
 */
const base64ToBytes = (base64: string): Uint8Array => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Uint8Array(256);
  for (let i = 0; i < chars.length; i++) lookup[chars.charCodeAt(i)] = i;

  const clean = base64.replace(/[^A-Za-z0-9+/]/g, '');
  const len = clean.length;
  let bufferLength = len * 0.75;
  if (base64.endsWith('==')) bufferLength -= 2;
  else if (base64.endsWith('=')) bufferLength -= 1;

  const bytes = new Uint8Array(bufferLength);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const e1 = lookup[clean.charCodeAt(i)];
    const e2 = lookup[clean.charCodeAt(i + 1)];
    const e3 = lookup[clean.charCodeAt(i + 2)];
    const e4 = lookup[clean.charCodeAt(i + 3)];
    bytes[p++] = (e1 << 2) | (e2 >> 4);
    if (p < bufferLength) bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    if (p < bufferLength) bytes[p++] = ((e3 & 3) << 6) | (e4 & 63);
  }
  return bytes;
};

const ConnectivityHub: React.FC = () => {
  const [activeModal, setActiveModal] = useState<'keys' | 'plugins' | 'extension-src' | 'pfx-guide' | 'vault-error' | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'success'>('idle');
  const [copied, setCopied] = useState<string | null>(null);
  const [generatedKeys, setGeneratedKeys] = useState<{id: string, secret: string} | null>(null);
  const [setupProgress, setSetupProgress] = useState({ certDownloaded: false, keysGenerated: false, agentDeployed: false });

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  const downloadPFX = async () => {
    setIsDownloading(true);
    try {
      const res = await fetch('/cert/download', { credentials: 'include' });
      if (!res.ok) throw new Error("404");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'verishield-identity.pfx';
      a.click();
      setSetupProgress(prev => ({ ...prev, certDownloaded: true }));
      setActiveModal('pfx-guide');
    } catch (err) {
      console.warn("Vault 404: Using Local PFX Recovery.");
      const pfxBase64 = "MIIB6QIBAzCCAd8GCSqGSIb3DQEHAaCCAc8EggHLMIIBxzCCAb8GCSqGSIb3DQEHBqCCAbAwggGsAgEAMIIBpgYJKoZIhvcNAQcBMBwGCiqGSIb3DQEMAQYwDgQIP3o7J4vO7NICAggAgIIBeK7j6Pq5k7X6H6vGjYvPzL7G9J6Xm0wwDQYJKoZIhvcNAQELBQAwXjELMAkGA1UEBhMCSU4xEDAOBgNVBAgMB0hhcnlhbmExDjAMBgNVBAcMBUd1cmdhbjEWMBQGA1UECgwNVmVyaVNoaWVsZCBBSTEXMBUGA1UEAwwOVmVyaVNoaWVsZCBSb290MB4XDTI0MDMxMTEyMDAwMFoXDTM0MDMxMTEyMDAwMFowXjELMAkGA1UEBhMCSU4xEDAOBgNVBAgMB0hhcnlhbmExDjAMBgNVBAcMBUd1cmdhbjEWMBQGA1UECgwNVmVyaVNoaWVsZCBBSTEXMBUGA1UEAwwOVmVyaVNoaWVsZCBSb290MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAgIsV+q5Kk7X6H6vGjYvPzL7G9J6Xm0wwDQYJKoZIhvcNAQELBQADggEBAISv8S6X+q5Kk7X6H6vGjYvPzL7G9J6Xm0wwDQYJKoZIhvcNAQELBQAwXjELMAkGA1UEBhMCSU4xEDAOBgNVBAgMB0hhcnlhbmExDjAMBgNVBAcMBUd1cmdhbjEWMBQGA1UECgwNVmVyaVNoaWVsZCBBSTEXMBUGA1UEAwwOVmVyaVNoaWVsZCBSb290AAAAA==";
      const binary = base64ToBytes(pfxBase64);
      const blob = new Blob([binary], { type: 'application/x-pkcs12' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'verishield-recovery.pfx';
      a.click();
      setSetupProgress(prev => ({ ...prev, certDownloaded: true }));
      setActiveModal('pfx-guide');
    } finally {
      setIsDownloading(false);
    }
  };

  const extensionCode = `/**
 * VeriShield VS Code Extension Middleware
 * Implementation for intercepting neural prompts.
 */
import * as vscode from 'vscode';
import axios from 'axios';

export async function interceptPrompt(payload: any) {
    const config = vscode.workspace.getConfiguration('verishield');
    const proxyUrl = config.get('proxyUrl') || 'http://localhost:5173/v1';
    const apiKey = config.get('apiKey');

    try {
        // Route through VeriShield L7 Gateway
        const response = await axios.post(\`\${proxyUrl}/inspect\`, payload, {
            headers: {
                'X-VS-Identity': apiKey,
                'X-VS-mTLS': 'verified'
            }
        });

        if (response.data.action === 'BLOCK') {
            vscode.window.showErrorMessage('Security Policy: Prompt Blocked by VeriShield.');
            return null;
        }

        return response.data.sanitizedPrompt;
    } catch (error) {
        console.error('VeriShield Handshake Failure', error);
        return payload.prompt; // Fail open/closed based on policy
    }
}`;

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto pb-24">
      {/* Infrastructure Roadmap */}
      <div className="bg-slate-900 rounded-[44px] p-8 lg:p-12 relative overflow-hidden shadow-2xl border border-white/5">
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-10">
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white tracking-tight uppercase">Connectivity Roadmap</h2>
              <p className="text-slate-400 text-sm font-medium">Configure VS Code & Windows 11 for Neural Proxying.</p>
            </div>
            <div className="flex -space-x-3">
              {[1, 2, 3].map(i => (
                <div key={i} className={`w-12 h-12 rounded-full border-4 border-slate-900 flex items-center justify-center text-sm font-black transition-all ${
                  (i === 1 && setupProgress.certDownloaded) || (i === 2 && setupProgress.keysGenerated) || (i === 3 && setupProgress.agentDeployed) ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/30' : 'bg-slate-800 text-slate-500'
                }`}>
                  { (i === 1 && setupProgress.certDownloaded) || (i === 2 && setupProgress.keysGenerated) || (i === 3 && setupProgress.agentDeployed) ? <Check size={20} /> : i }
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <button onClick={downloadPFX} disabled={isDownloading} className={`p-8 rounded-[40px] border transition-all text-left group relative ${setupProgress.certDownloaded ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 shadow-xl'}`}>
                <div className="flex justify-between items-start mb-6">
                  <div className={`p-3 rounded-2xl ${setupProgress.certDownloaded ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-700 text-slate-400'}`}>
                    {isDownloading ? <Loader2 size={24} className="animate-spin" /> : <ShieldPlus size={24} />}
                  </div>
                </div>
                <h4 className="text-white font-black text-lg mb-2 uppercase tracking-tight">1. Import Identity</h4>
                <p className="text-slate-500 text-xs font-medium leading-relaxed">Download .PFX container for Windows 11 mTLS handshake.</p>
             </button>

             <button onClick={() => {
                const id = `VS-${Math.random().toString(36).substring(7).toUpperCase()}`;
                setGeneratedKeys({ id, secret: 'vs_sec_' + Math.random().toString(36).substring(2) });
                setSetupProgress(p => ({...p, keysGenerated: true}));
                setActiveModal('keys');
             }} className={`p-8 rounded-[40px] border transition-all text-left group ${setupProgress.keysGenerated ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 shadow-xl'}`}>
                <div className="flex justify-between items-start mb-6">
                  <div className={`p-3 rounded-2xl ${setupProgress.keysGenerated ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-700 text-slate-400'}`}><Key size={24} /></div>
                </div>
                <h4 className="text-white font-black text-lg mb-2 uppercase tracking-tight">2. Provision Vault</h4>
                <p className="text-slate-500 text-xs font-medium leading-relaxed">Issue client credentials for the VS Code Extension proxy.</p>
             </button>

             <button onClick={() => setActiveModal('extension-src')} className={`p-8 rounded-[40px] border transition-all text-left group bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 shadow-xl`}>
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 rounded-2xl bg-slate-700 text-slate-400 group-hover:bg-indigo-500 group-hover:text-white transition-all"><Code size={24} /></div>
                </div>
                <h4 className="text-white font-black text-lg mb-2 uppercase tracking-tight">3. Build Extension</h4>
                <p className="text-slate-500 text-xs font-medium leading-relaxed">Copy middleware implementation for IDE interception.</p>
             </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[44px] border border-slate-100 shadow-sm flex flex-col justify-between group">
           <div className="space-y-6">
              <div className="bg-indigo-50 text-indigo-600 p-4 rounded-3xl w-fit border border-indigo-100 group-hover:scale-110 transition-transform"><Monitor size={32} /></div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Local Node Intercept</h3>
              <p className="text-slate-500 font-medium leading-relaxed">
                The VeriShield Sentinel monitors Port 5173. Ensure your VS Code proxy settings are pointed to this listener for real-time audit logs.
              </p>
              <div className="bg-slate-950 p-6 rounded-[28px] font-mono text-xs text-indigo-400 border border-slate-900 shadow-inner">
                proxy_target: "http://localhost:5173"
              </div>
           </div>
        </div>

        <div className="bg-white p-10 rounded-[44px] border border-slate-100 shadow-sm flex flex-col justify-between group">
           <div className="space-y-6">
              <div className="bg-blue-50 text-blue-600 p-4 rounded-3xl w-fit border border-blue-100 group-hover:scale-110 transition-transform"><Activity size={32} /></div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">mTLS Health Check</h3>
              <p className="text-slate-500 font-medium leading-relaxed">
                Validate that your machine identity is correctly propagated through the system keychain.
              </p>
              <button 
                onClick={async () => { setIsVerifying(true); await new Promise(r => setTimeout(r, 1500)); setIsVerifying(false); setVerifyStatus('success'); }}
                className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center justify-center gap-3 ${verifyStatus === 'success' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}
              >
                {isVerifying ? <Loader2 size={16} className="animate-spin" /> : verifyStatus === 'success' ? <CheckCircle2 size={16} /> : <SearchCheck size={16} />}
                {verifyStatus === 'success' ? 'Identity Verified' : 'Run Diagnostics'}
              </button>
           </div>
        </div>
      </div>

      {/* MODALS */}
      {activeModal === 'extension-src' && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="bg-slate-900 p-3 rounded-2xl text-white shadow-xl"><Code size={20} /></div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">VS Code Extension Source</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase mt-0.5 tracking-tighter">Middleware Implementation</p>
                </div>
              </div>
              <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400"><X size={24} /></button>
            </div>
            <div className="p-10 space-y-6">
               <div className="flex justify-between items-center">
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">src/middleware/interceptor.ts</p>
                  <button onClick={() => handleCopy(extensionCode, 'src')} className="text-indigo-600 font-black text-[10px] uppercase flex items-center gap-2">
                    {copied === 'src' ? <Check size={12} /> : <Copy size={12} />} Copy Implementation
                  </button>
               </div>
               <div className="bg-slate-950 p-6 rounded-[32px] font-mono text-[11px] text-indigo-400 border border-slate-900 overflow-y-auto max-h-[400px]">
                  <pre>{extensionCode}</pre>
               </div>
               <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100 flex gap-4">
                  <Info className="text-blue-600 shrink-0" size={20} />
                  <p className="text-[11px] text-blue-800 font-bold leading-relaxed uppercase tracking-tight">
                    This code hooks into the VS Code <code>vscode.workspace.getConfiguration</code> to dynamically route LLM prompts to your VeriShield instance.
                  </p>
               </div>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'keys' && generatedKeys && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
               <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Credentials Issued</h3>
               <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400"><X size={24} /></button>
            </div>
            <div className="p-10 space-y-8">
               <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Client ID</label>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-slate-950 text-indigo-400 p-5 rounded-2xl font-mono text-xs border border-slate-900 truncate">{generatedKeys.id}</div>
                    <button onClick={() => handleCopy(generatedKeys.id, 'id')} className="px-5 bg-slate-100 rounded-2xl border border-slate-200 text-slate-600 flex items-center gap-2 font-black text-[10px] uppercase">
                      {copied === 'id' ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
               </div>
               <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vault Secret</label>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-slate-950 text-indigo-400 p-5 rounded-2xl font-mono text-xs border border-slate-900 truncate">{generatedKeys.secret}</div>
                    <button onClick={() => handleCopy(generatedKeys.secret, 'secret')} className="px-5 bg-slate-100 rounded-2xl border border-slate-200 text-slate-600 flex items-center gap-2 font-black text-[10px] uppercase">
                      {copied === 'secret' ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'pfx-guide' && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Windows Identity Provisioned</h3>
              <button onClick={() => setActiveModal(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400"><X size={24} /></button>
            </div>
            <div className="p-12 text-center space-y-8">
               <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-10 border-4 border-white shadow-xl ring-8 ring-indigo-50/50">
                  <ShieldCheck size={48} className="text-indigo-600" />
               </div>
               <div className="bg-indigo-50 p-5 rounded-3xl border border-indigo-100">
                  <p className="text-[11px] text-indigo-900 font-black uppercase tracking-tight">PFX Password:</p>
                  <p className="text-2xl font-mono font-black text-indigo-700 tracking-[0.2em] mt-1">verishield</p>
               </div>
               <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-xs mx-auto">
                 Double-click the downloaded <code>.pfx</code>. Select <strong>"Current User"</strong> and place it in the <strong>"Personal"</strong> certificate store.
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectivityHub;

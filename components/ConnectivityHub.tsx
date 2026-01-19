
import React, { useState } from 'react';
import { Terminal, Cpu, Monitor, Code, Zap, Globe, Layers, Key, ShieldCheck, Check, AlertOctagon, ShieldAlert, Database } from 'lucide-react';

const ConnectivityHub: React.FC = () => {
  const [failSafeMode, setFailSafeMode] = useState<'closed' | 'open'>('closed');

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Infrastructure Hub</h2>
          <p className="text-slate-500">Route your organizational neural traffic through VeriShield nodes.</p>
        </div>
        <div className="bg-indigo-50 px-4 py-2 rounded-full border border-indigo-100 flex items-center gap-2">
          <ShieldCheck size={14} className="text-indigo-600" />
          <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">mTLS v3.0</span>
        </div>
      </header>

      {/* Operational Safety Controls */}
      <section className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-2xl border border-red-100">
              <AlertOctagon size={24} />
            </div>
            <div>
              <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Fail-Safe Protocol</h4>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">System behavior during Inspector downtime</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setFailSafeMode('closed')}
              className={`p-6 rounded-3xl border-2 transition-all text-left space-y-3 ${failSafeMode === 'closed' ? 'bg-slate-950 border-slate-950 text-white shadow-xl' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
            >
              <ShieldAlert size={20} className={failSafeMode === 'closed' ? 'text-red-400' : 'text-slate-300'} />
              <div className="font-black text-[10px] uppercase tracking-widest">Fail-Closed (Secure)</div>
              <p className="text-[10px] opacity-60 leading-relaxed font-bold">Standard for Banking. If inspection fails, all AI traffic is blocked.</p>
            </button>
            <button 
              onClick={() => setFailSafeMode('open')}
              className={`p-6 rounded-3xl border-2 transition-all text-left space-y-3 ${failSafeMode === 'open' ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
            >
              <Zap size={20} className={failSafeMode === 'open' ? 'text-indigo-200' : 'text-slate-300'} />
              <div className="font-black text-[10px] uppercase tracking-widest">Fail-Open (Velocity)</div>
              <p className="text-[10px] opacity-60 leading-relaxed font-bold">Standard for Dev. Traffic bypasses inspection if engine is offline.</p>
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <Database size={24} />
            </div>
            <div>
              <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Customer Managed Keys (BYOK)</h4>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Full sovereignty over ledger encryption</p>
            </div>
          </div>
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active HSM Provider</span>
                <span className="text-[10px] font-black text-indigo-600 bg-white px-3 py-1 rounded-lg border border-indigo-100">AWS KMS (US-EAST-1)</span>
             </div>
             <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-full"></div>
             </div>
             <button className="w-full py-3 bg-white text-slate-900 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
                Rotate Encryption Keys
             </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
          <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl w-fit mb-6 border border-indigo-100 group-hover:scale-110 transition-transform">
            <Globe size={28} />
          </div>
          <h3 className="font-black text-slate-900 text-xl mb-3 tracking-tight">API Gateway Proxy</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed flex-1 mb-8">
            Global routing layer. Divert all OpenAI, Anthropic, and Gemini SDK traffic to our hardened vault endpoint.
          </p>
          <div className="bg-slate-950 rounded-2xl p-4 font-mono text-[11px] text-indigo-400 mb-6 border border-slate-900 shadow-inner">
            <span className="text-slate-600">baseURL:</span> "https://vault.verishield.ai/v1"
          </div>
          <button className="w-full py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
            Generate Vault Keys
          </button>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
          <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl w-fit mb-6 border border-blue-100 group-hover:scale-110 transition-transform">
            <Code size={28} />
          </div>
          <h3 className="font-black text-slate-900 text-xl mb-3 tracking-tight">Developer Tooling</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed flex-1 mb-8">
            Deploy managed extensions for VS Code, Cursor, and IntelliJ to prevent proprietary code leaks in real-time.
          </p>
          <div className="flex gap-3 mb-6">
            <span className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black text-slate-500 uppercase tracking-widest border border-slate-200">VS Code</span>
            <span className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-black text-slate-500 uppercase tracking-widest border border-slate-200">JetBrains</span>
          </div>
          <button className="w-full py-3 bg-slate-50 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100">
            Access Plugin Portal
          </button>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 flex flex-col hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
          <div className="bg-slate-900 text-white p-4 rounded-2xl w-fit mb-6 shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform">
            <Monitor size={28} />
          </div>
          <h3 className="font-black text-slate-900 text-xl mb-3 tracking-tight">Neural Firewall</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed flex-1 mb-8">
            Managed browser profiles to block unauthorized AI web interfaces and scan every DOM-level prompt.
          </p>
          <div className="flex items-center gap-3 text-[10px] text-indigo-600 font-black uppercase tracking-widest mb-6 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
            <Layers size={14} /> DOM-Inspection: Active
          </div>
          <button className="w-full py-3 bg-slate-50 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all border border-slate-100">
            Deploy Policy Agent
          </button>
        </div>
      </div>

      <div className="bg-slate-950 rounded-[40px] p-10 lg:p-16 text-white relative overflow-hidden ring-1 ring-white/10">
        <div className="flex flex-col lg:flex-row gap-12 items-center relative z-10">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-500/20 text-indigo-400 rounded-full border border-indigo-500/30 text-[10px] font-black uppercase tracking-[0.2em]">
              Encrypted Network Layer
            </div>
            <h3 className="text-3xl font-black tracking-tighter">Mutual TLS Architecture</h3>
            <p className="text-slate-400 text-base leading-relaxed font-medium max-w-xl">
              Our on-premise relay nodes use mTLS to ensure that every neural handshake is cryptographically verified. VeriShield acts as the sole Certificate Authority for all AI egress traffic.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              {['SOC2 Type II', 'ISO 27001', 'HIPAA Ready', 'GDPR Sovereignty'].map(badge => (
                <div key={badge} className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-lg border border-white/10 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  <Check size={12} className="text-indigo-500" /> {badge}
                </div>
              ))}
            </div>
          </div>
          <div className="flex-shrink-0 bg-slate-900/80 backdrop-blur-xl p-8 rounded-[40px] border border-slate-800 w-full lg:w-[360px] shadow-2xl">
             <div className="flex justify-between items-center mb-6">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Root CA Certificate</span>
                <Key size={18} className="text-indigo-500" />
             </div>
             <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 font-mono text-[9px] text-slate-500 mb-8 break-all leading-tight shadow-inner">
               -----BEGIN CERTIFICATE-----
               MIIDUzCCAjugAwIBAgIUW1V9Z0QyZ...
               T6Lp5X1w9k0Y2J5M1...
               ... (ENCRYPTED_PAYLOAD) ...
               -----END CERTIFICATE-----
             </div>
             <button className="w-full py-4 bg-white text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all shadow-xl">
               Download mTLS Root
             </button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/10 blur-[120px] rounded-full -ml-48 -mb-48"></div>
      </div>
    </div>
  );
};

export default ConnectivityHub;

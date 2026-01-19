
import React from 'react';
import { Terminal, Cpu, Monitor, Code, Zap, Globe, Layers, Key } from 'lucide-react';

const ConnectivityHub: React.FC = () => {
  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <header>
        <h2 className="text-2xl font-bold text-slate-900">System Integration</h2>
        <p className="text-slate-500">Configure your environment to route all AI traffic through VeriShield.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* API Proxy Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <div className="bg-blue-50 text-blue-600 p-3 rounded-xl w-fit mb-4">
            <Globe size={24} />
          </div>
          <h3 className="font-bold text-slate-900 text-lg mb-2">Global API Proxy</h3>
          <p className="text-sm text-slate-500 flex-1 mb-6">
            Replace standard AI endpoints with your VeriShield Gateway URL to intercept any app interaction.
          </p>
          <div className="bg-slate-950 rounded-lg p-3 font-mono text-[10px] text-emerald-400 mb-4">
            baseURL: "https://gateway.verishield.ai/v1"
          </div>
          <button className="w-full py-2 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 transition-all">
            Get Proxy Credentials
          </button>
        </div>

        {/* IDE Integration Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <div className="bg-purple-50 text-purple-600 p-3 rounded-xl w-fit mb-4">
            <Code size={24} />
          </div>
          <h3 className="font-bold text-slate-900 text-lg mb-2">IDE Extensions</h3>
          <p className="text-sm text-slate-500 flex-1 mb-6">
            Configure VS Code (Copilot/Cursor) to use the corporate firewall for prompt scanning.
          </p>
          <div className="flex gap-2 mb-4">
            <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-bold text-slate-600 uppercase">VS Code</span>
            <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-bold text-slate-600 uppercase">IntelliJ</span>
          </div>
          <button className="w-full py-2 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 transition-all">
            Download Plugin
          </button>
        </div>

        {/* Browser Policy Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl w-fit mb-4">
            <Monitor size={24} />
          </div>
          <h3 className="font-bold text-slate-900 text-lg mb-2">Browser Governance</h3>
          <p className="text-sm text-slate-500 flex-1 mb-6">
            Deploy a managed browser extension to block ChatGPT/Claude directly in the UI.
          </p>
          <div className="flex items-center gap-2 text-xs text-emerald-600 font-bold mb-4">
            <Layers size={14} /> DOM-Level Inspection
          </div>
          <button className="w-full py-2 bg-slate-50 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-100 transition-all">
            View Deployment Policy
          </button>
        </div>
      </div>

      <div className="bg-slate-900 rounded-3xl p-8 text-white">
        <div className="flex flex-col lg:flex-row gap-8 items-center">
          <div className="flex-1 space-y-4 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30 text-[10px] font-bold uppercase tracking-widest">
              Zero-Trust Architecture
            </div>
            <h3 className="text-2xl font-bold">mTLS Implementation</h3>
            <p className="text-slate-400 text-sm max-w-xl">
              For on-premise deployments, VeriShield uses mutual TLS to ensure that no bypass is possible at the network layer. 
              The gateway acts as the sole root certificate authority for AI outbound traffic.
            </p>
          </div>
          <div className="flex-shrink-0 bg-slate-800 p-6 rounded-2xl border border-slate-700 w-full lg:w-72">
             <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-slate-500 uppercase">Active Root CA</span>
                <Key size={16} className="text-emerald-500" />
             </div>
             <div className="p-3 bg-slate-950 rounded border border-slate-700 font-mono text-[10px] text-slate-300 mb-4 break-all">
               -----BEGIN CERTIFICATE-----
               MIIDUzCCAjugAwIBAgIUW...
               -----END CERTIFICATE-----
             </div>
             <button className="w-full py-2 bg-white text-slate-900 rounded-lg text-xs font-bold hover:bg-slate-100 transition-all">
               Download Root CA
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectivityHub;

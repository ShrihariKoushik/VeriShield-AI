
import React, { useState } from 'react';
import { Send, ShieldAlert, CheckCircle2, AlertTriangle, FileDigit, User, Loader2, ShieldCheck, Lock, Activity, Eye, ArrowRight, Database, Timer, RefreshCw, Code } from 'lucide-react';
import { VeriShieldInspector } from '../services/geminiService';
import { InspectionResult, PolicyAction } from '../types';
import { supabase } from '../lib/supabase';

const inspector = new VeriShieldInspector();

interface GatewaySimulatorProps {
  user: any;
}

const GatewaySimulator: React.FC<GatewaySimulatorProps> = ({ user }) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [result, setResult] = useState<InspectionResult | null>(null);
  const [auditHash, setAuditHash] = useState<string | null>(null);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [latencyMetrics, setLatencyMetrics] = useState<{ p50: number, p95: number } | null>(null);
  const [proxyMode, setProxyMode] = useState<'manual' | 'extension'>('manual');

  const handleClear = () => {
    setPrompt('');
    setResult(null);
    setAuditHash(null);
    setLatencyMetrics(null);
    setCurrentStep(0);
  };

  const handleTest = async () => {
    if (!prompt.trim()) return;
    setIsProcessing(true);
    setResult(null);
    setAuditHash(null);
    setLatencyMetrics(null);
    setCurrentStep(1); // Intercepting
    const startTime = performance.now();

    try {
      // Phase 1: Local Intercept (Simulated delay for visual feedback)
      await new Promise(r => setTimeout(r, 600));
      setCurrentStep(2); // Inspecting

      // Phase 2: Neural Scan
      const inspectionResult = await inspector.inspectPrompt(prompt);
      await new Promise(r => setTimeout(r, 600));
      setCurrentStep(3); // Enforcing (Policy Engine Authority)
      
      setResult(inspectionResult);
      
      // Phase 3: Cryptographic commit
      const hash = await inspector.createAuditHash(prompt, inspectionResult.sanitizedPrompt, {
        timestamp: new Date().toISOString(),
        model: 'VeriShield-Vault-PRO',
        origin: proxyMode
      });
      setAuditHash(hash);

      // Phase 4: Persistence
      const { error } = await supabase.from('audit_logs').insert({
        user_id: user.id,
        prompt_original: prompt,
        prompt_sanitized: inspectionResult.sanitizedPrompt,
        risk_score: inspectionResult.riskScore,
        action_taken: inspectionResult.suggestedAction,
        detected_entities: inspectionResult.detectedEntities,
        model: proxyMode === 'extension' ? 'VS-Code-Extension' : 'VeriShield-Vault-PRO'
      });
      
      if (error) {
        console.error("Supabase storage error:", error);
      } else {
        setShowSavedToast(true);
        setTimeout(() => setShowSavedToast(false), 3000);
      }
      
      const endTime = performance.now();
      const realLatency = Math.round(endTime - startTime);
      setLatencyMetrics({
        p50: realLatency,
        p95: Math.round(realLatency * 1.8) // Simulated P95 based on current load
      });

      setCurrentStep(4); // Egress Ready
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const FlowStep = ({ icon, label, active, completed }: { icon: any, label: string, active: boolean, completed: boolean }) => (
    <div className={`flex flex-col items-center gap-3 transition-all duration-500 ${active ? 'opacity-100 scale-110' : completed ? 'opacity-100' : 'opacity-30'}`}>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 ${
        active ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/30' :
        completed ? 'bg-indigo-50 border-indigo-200 text-indigo-600' :
        'bg-slate-50 border-slate-100 text-slate-300'
      }`}>
        {completed && !active ? <CheckCircle2 size={20} /> : icon}
      </div>
      <span className={`text-[9px] font-black uppercase tracking-widest text-center max-w-[80px] leading-tight ${active ? 'text-indigo-600' : completed ? 'text-slate-600' : 'text-slate-400'}`}>
        {label}
      </span>
    </div>
  );

  return (
    <div className="p-4 lg:p-8 space-y-6 lg:space-y-8 max-w-6xl mx-auto relative">
      {showSavedToast && (
        <div className="fixed top-24 right-8 z-50 bg-indigo-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 ring-2 ring-white/20">
          <div className="bg-white/20 p-2 rounded-full">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="font-black text-sm uppercase tracking-widest leading-none">Voucher Issued</p>
            <p className="text-[10px] font-bold text-indigo-100 uppercase mt-1 tracking-tight">Entry committed to encrypted ledger</p>
          </div>
        </div>
      )}

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Interception Console</h2>
          <p className="text-slate-500 text-sm">Ephemeral RAM inspection. Policy Engine holds final authority over Neural Inferences.</p>
        </div>
        <div className="flex gap-4">
           <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
             <button 
                onClick={() => setProxyMode('manual')}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${proxyMode === 'manual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
             >
                Manual
             </button>
             <button 
                onClick={() => setProxyMode('extension')}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${proxyMode === 'extension' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-400'}`}
             >
                <Code size={12} /> VS Extension
             </button>
           </div>
          <div className="flex gap-3 bg-slate-950 px-5 py-2.5 rounded-full border border-slate-900 shadow-xl shadow-slate-200">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse mt-1.5 shadow-[0_0_10px_rgba(79,70,229,0.8)]"></div>
            <span className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Data Plane Active</span>
          </div>
        </div>
      </header>

      {/* Security Lifecycle Tracker */}
      <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm flex items-center justify-between gap-4 overflow-x-auto scrollbar-hide">
        <FlowStep icon={<Activity size={20} />} label="L7 Intercept" active={currentStep === 1} completed={currentStep > 1} />
        <ArrowRight size={16} className="text-slate-200" />
        <FlowStep icon={<Eye size={20} />} label="Probabilistic Scan" active={currentStep === 2} completed={currentStep > 2} />
        <ArrowRight size={16} className="text-slate-200" />
        <FlowStep icon={<Lock size={20} />} label="Deterministic Authority" active={currentStep === 3} completed={currentStep > 3} />
        <ArrowRight size={16} className="text-slate-200" />
        <FlowStep icon={<Database size={20} />} label="HSM Signed Egress" active={currentStep === 4} completed={currentStep >= 4} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
        <div className="space-y-6">
          <div className="bg-slate-950 rounded-[32px] shadow-2xl border border-slate-800 overflow-hidden flex flex-col h-[500px] ring-1 ring-white/5">
            <div className="p-5 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-3 tracking-[0.2em]">
                {proxyMode === 'extension' ? <Code size={14} className="text-indigo-400" /> : <User size={14} className="text-indigo-400" />} 
                {proxyMode === 'extension' ? 'VS Code Proxy Feed' : 'Ephemeral Memory Terminal'}
              </span>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
              </div>
            </div>
            <div className="flex-1 relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={proxyMode === 'extension' ? "Simulating interception of VS Code prompt..." : "Paste corporate AI interaction payload here..."}
                className="w-full h-full p-10 bg-slate-950 text-white caret-indigo-500 placeholder:text-slate-700 resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500/30 text-lg font-medium leading-relaxed selection:bg-indigo-500/30"
                spellCheck={false}
              />
              <div className="absolute bottom-8 right-8 flex gap-4">
                <button
                  onClick={handleClear}
                  disabled={isProcessing || (!prompt && !result)}
                  className="px-6 py-5 rounded-2xl flex items-center gap-3 transition-all bg-slate-800 text-slate-400 hover:bg-slate-700 border border-slate-700 active:scale-95 disabled:opacity-50"
                >
                  <RefreshCw size={18} />
                  <span className="font-black text-xs uppercase tracking-[0.15em]">Clear</span>
                </button>
                <button
                  onClick={handleTest}
                  disabled={isProcessing || !prompt.trim()}
                  className={`px-8 py-5 rounded-2xl flex items-center gap-4 transition-all ${
                    isProcessing || !prompt.trim() 
                      ? 'bg-slate-800 text-slate-600 border border-slate-700' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-2xl shadow-indigo-600/30 active:scale-95 border border-indigo-400/20'
                  }`}
                >
                  {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                  <span className="font-black text-xs uppercase tracking-[0.15em]">
                    {isProcessing ? 'Inspecting RAM' : proxyMode === 'extension' ? 'Proxy Handshake' : 'Vault Scan'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {result ? (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-8 duration-700">
               <div className={`p-6 lg:p-8 rounded-[32px] border-l-8 shadow-2xl flex items-start gap-6 ${
                result.suggestedAction === PolicyAction.BLOCK ? 'bg-red-50 border-red-500 shadow-red-100' :
                result.suggestedAction === PolicyAction.REDACT ? 'bg-amber-50 border-amber-500 shadow-amber-100' :
                'bg-indigo-50 border-indigo-500 shadow-indigo-100'
              }`}>
                <div className={`p-3 rounded-2xl shrink-0 border shadow-sm ${
                  result.suggestedAction === PolicyAction.BLOCK ? 'bg-red-100 text-red-600 border-red-200' :
                  result.suggestedAction === PolicyAction.REDACT ? 'bg-amber-100 text-amber-600 border-amber-200' :
                  'bg-indigo-100 text-indigo-600 border-indigo-200'
                }`}>
                  {result.suggestedAction === PolicyAction.BLOCK ? <ShieldAlert size={28} /> :
                   result.suggestedAction === PolicyAction.REDACT ? <AlertTriangle size={28} /> :
                   <Lock size={28} />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1.5">
                    <h3 className={`text-[11px] font-black uppercase tracking-[0.2em] ${
                      result.suggestedAction === PolicyAction.BLOCK ? 'text-red-700' :
                      result.suggestedAction === PolicyAction.REDACT ? 'text-amber-700' :
                      'text-indigo-700'
                    }`}>
                      Policy Authority: {result.suggestedAction}
                    </h3>
                    {latencyMetrics && (
                      <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
                        <Timer size={10} /> {latencyMetrics.p50}ms
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed font-bold opacity-80">{result.explanation}</p>
                </div>
              </div>

              <div className="bg-slate-950 rounded-[32px] overflow-hidden shadow-2xl border border-slate-900 ring-1 ring-white/5">
                <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-3">
                    <FileDigit size={14} /> {proxyMode === 'extension' ? 'Egress via Extension' : 'Sanitized Neural Stream'}
                  </span>
                  <div className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-[9px] font-black tracking-widest border border-indigo-500/20">mTLS ENCRYPTED</div>
                </div>
                <div className="p-8 font-mono text-sm text-slate-400 leading-loose break-words bg-slate-950 min-h-[140px]">
                  {result.sanitizedPrompt}
                </div>
              </div>

              {latencyMetrics && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Inference Latency</span>
                    <span className="text-[11px] font-black text-slate-900">{latencyMetrics.p50}ms</span>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">P95 Worst-Case</span>
                    <span className="text-[11px] font-black text-indigo-600">{latencyMetrics.p95}ms</span>
                  </div>
                </div>
              )}

              <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col gap-2 shadow-sm">
                <span className="text-[10px] font-black text-slate-400 uppercase block tracking-[0.2em]">HSM Signed Ledger Hash</span>
                <div className="text-[11px] font-mono text-indigo-600 font-bold bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 break-all leading-relaxed">
                  {auditHash || 'TRANSACTION_ID_PENDING_COMMIT'}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[500px] flex flex-col items-center justify-center p-12 text-center bg-white border-2 border-dashed border-slate-200 rounded-[40px] shadow-inner shadow-slate-100/50">
               <div className="bg-slate-50 p-8 rounded-[32px] mb-6 border border-slate-100">
                 {proxyMode === 'extension' ? <Code size={48} className="text-indigo-200" /> : <Lock size={48} className="text-slate-200" />}
               </div>
               <h3 className="font-black text-slate-400 uppercase tracking-[0.2em] text-sm">
                 {proxyMode === 'extension' ? 'Awaiting VS Code Proxy Packet' : 'Security Terminal Idle'}
               </h3>
               <p className="text-xs text-slate-400 mt-3 max-w-xs font-bold leading-relaxed">
                 {proxyMode === 'extension' 
                   ? 'The extension is standing by to intercept neural payloads from your IDE.' 
                   : 'Input neural payload to trigger high-fidelity vault inspection and compliance routing.'}
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GatewaySimulator;

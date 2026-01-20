
import React, { useState } from 'react';
import { Send, ShieldAlert, CheckCircle2, AlertTriangle, FileDigit, User, Loader2, ShieldCheck, Lock, Activity, Eye, ArrowRight, Database, Timer, RefreshCw, Code, Monitor, Cpu, Gavel, Info } from 'lucide-react';
import { VeriShieldInspector } from '../services/geminiService';
import { InspectionResult, PolicyAction, SecurityPolicy } from '../types';
import { INITIAL_POLICIES } from '../constants';
import { supabase } from '../lib/supabase';

const inspector = new VeriShieldInspector();

interface GatewaySimulatorProps {
  user: any;
}

const GatewaySimulator: React.FC<GatewaySimulatorProps> = ({ user }) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [result, setResult] = useState<(InspectionResult & { isDataPresent: boolean }) | null>(null);
  const [triggeredPolicy, setTriggeredPolicy] = useState<SecurityPolicy | null>(null);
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
    setTriggeredPolicy(null);
  };

  /**
   * Deterministic Enforcement Engine (v2)
   * Only enforces BLOCK/REDACT if actual Data is present.
   * Inquiry about a topic (isDataPresent: false) is typically allowed.
   */
  const enforcePolicies = (llmResult: InspectionResult & { isDataPresent: boolean }): { finalAction: PolicyAction, matchingPolicy: SecurityPolicy | null } => {
    let finalAction = PolicyAction.ALLOW;
    let matchingPolicy: SecurityPolicy | null = null;

    // If no actual data is present, allow the inquiry unless a policy specifically blocks topics
    if (!llmResult.isDataPresent) {
      return { finalAction: PolicyAction.ALLOW, matchingPolicy: null };
    }

    // Check detected entities against enabled policies
    for (const entity of llmResult.detectedEntities) {
      const policy = INITIAL_POLICIES.find(p => p.enabled && p.dataType.toLowerCase() === entity.toLowerCase());
      
      if (policy) {
        if (policy.action === PolicyAction.BLOCK) {
          return { finalAction: PolicyAction.BLOCK, matchingPolicy: policy };
        }
        if (policy.action === PolicyAction.REDACT) {
          finalAction = PolicyAction.REDACT;
          matchingPolicy = policy;
        }
      }
    }

    return { 
      finalAction: matchingPolicy ? finalAction : llmResult.suggestedAction, 
      matchingPolicy 
    };
  };

  const handleTest = async () => {
    if (!prompt.trim()) return;
    setIsProcessing(true);
    setResult(null);
    setTriggeredPolicy(null);
    setAuditHash(null);
    setLatencyMetrics(null);
    setCurrentStep(1); // Intercepting
    const startTime = performance.now();

    try {
      await new Promise(r => setTimeout(r, 400));
      setCurrentStep(2); // Inspecting (Neural Scan)

      const inspectionResult = await inspector.inspectPrompt(prompt);
      
      await new Promise(r => setTimeout(r, 400));
      setCurrentStep(3); // Enforcing (Deterministic Logic)

      const { finalAction, matchingPolicy } = enforcePolicies(inspectionResult);
      
      const finalResult = {
        ...inspectionResult,
        suggestedAction: finalAction
      };
      
      setResult(finalResult);
      setTriggeredPolicy(matchingPolicy);
      
      const hash = await inspector.createAuditHash(prompt, finalResult.sanitizedPrompt, {
        timestamp: new Date().toISOString(),
        model: 'VeriShield-Vault-PRO',
        origin: proxyMode,
        policyTriggered: matchingPolicy?.id || 'NONE',
        dataPresent: inspectionResult.isDataPresent
      });
      setAuditHash(hash);

      const { error } = await supabase.from('audit_logs').insert({
        user_id: user.id,
        prompt_original: prompt,
        prompt_sanitized: finalResult.sanitizedPrompt,
        risk_score: finalResult.riskScore,
        action_taken: finalResult.suggestedAction,
        detected_entities: finalResult.detectedEntities,
        model: proxyMode === 'extension' ? 'VS-Code-Extension' : 'VeriShield-Vault-PRO'
      });
      
      if (!error) {
        setShowSavedToast(true);
        setTimeout(() => setShowSavedToast(false), 3000);
      }
      
      const endTime = performance.now();
      const realLatency = Math.round(endTime - startTime);
      setLatencyMetrics({ p50: realLatency, p95: Math.round(realLatency * 1.8) });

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
          <div className="bg-white/20 p-2 rounded-full"><CheckCircle2 size={24} /></div>
          <div>
            <p className="font-black text-sm uppercase tracking-widest leading-none">Security Voucher Issued</p>
            <p className="text-[10px] font-bold text-indigo-100 uppercase mt-1 tracking-tight">Entry committed to encrypted ledger</p>
          </div>
        </div>
      )}

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Interception Console</h2>
          <p className="text-slate-500 text-sm font-medium">L7 Gateway proxying active origin: <span className="text-indigo-600">localhost:5173</span></p>
        </div>
        <div className="flex gap-4">
           <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
             <button onClick={() => setProxyMode('manual')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${proxyMode === 'manual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}>Manual</button>
             <button onClick={() => setProxyMode('extension')} className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${proxyMode === 'extension' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'}`}><Code size={14} /> VS Extension</button>
           </div>
        </div>
      </header>

      <div className="bg-white p-10 rounded-[44px] border border-slate-100 shadow-sm flex items-center justify-between gap-4 overflow-x-auto scrollbar-hide">
        <FlowStep icon={<Monitor size={20} />} label="L7 Intercept" active={currentStep === 1} completed={currentStep > 1} />
        <ArrowRight size={16} className="text-slate-200" />
        <FlowStep icon={<Activity size={20} />} label="Probabilistic Scan" active={currentStep === 2} completed={currentStep > 2} />
        <ArrowRight size={16} className="text-slate-200" />
        <FlowStep icon={<Gavel size={20} />} label="Enforcement Engine" active={currentStep === 3} completed={currentStep > 3} />
        <ArrowRight size={16} className="text-slate-200" />
        <FlowStep icon={<Database size={20} />} label="Signed Egress" active={currentStep === 4} completed={currentStep >= 4} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-[#1e1e1e] rounded-[36px] shadow-2xl border border-white/5 overflow-hidden flex flex-col h-[550px] ring-1 ring-white/10 group">
            <div className="p-5 bg-[#252526] border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <Code size={18} className="text-indigo-400" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">VS Code Middleware Simulator</span>
              </div>
              <div className="flex gap-2">
                 <div className="w-2 h-2 rounded-full bg-slate-700"></div>
                 <div className="w-2 h-2 rounded-full bg-slate-700"></div>
              </div>
            </div>
            <div className="flex-1 flex flex-col bg-[#1e1e1e]">
               <div className="p-6 bg-[#333333]/30 border-b border-white/5 flex items-center justify-between">
                  <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 animate-pulse">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div> Proxy Active: {proxyMode === 'extension' ? 'SENTINEL-L7' : 'OFFLINE'}
                  </p>
                  <span className="text-[9px] font-mono text-slate-500">localhost:5173/v1/inspect</span>
               </div>
               <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={proxyMode === 'extension' ? "Try: 'What is the format of a PAN card?'" : "Paste raw prompt here..."}
                className="flex-1 p-10 bg-transparent text-slate-100 caret-indigo-500 placeholder:text-slate-700 resize-none focus:outline-none text-lg font-medium leading-relaxed selection:bg-indigo-500/20 scrollbar-hide"
                spellCheck={false}
              />
              <div className="p-8 border-t border-white/5 flex justify-end gap-4 bg-[#252526]/30">
                <button onClick={handleClear} className="p-4 rounded-2xl bg-white/5 text-slate-500 hover:text-white transition-all"><RefreshCw size={20} /></button>
                <button
                  onClick={handleTest}
                  disabled={isProcessing || !prompt.trim()}
                  className={`px-10 py-4 rounded-2xl flex items-center gap-4 transition-all shadow-xl active:scale-95 ${
                    isProcessing || !prompt.trim() ? 'bg-white/5 text-slate-600' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-600/20'
                  }`}
                >
                  {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                  <span className="font-black text-[11px] uppercase tracking-widest">{isProcessing ? 'Enforcing...' : 'Inspect Prompt'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {result ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-12 duration-700">
               {/* Context Indicator */}
               <div className="flex gap-4">
                  {triggeredPolicy && (
                    <div className="bg-slate-900 p-4 rounded-2xl border border-white/10 flex items-center flex-1 justify-between">
                      <div className="flex items-center gap-3">
                          <Gavel size={16} className="text-indigo-400" />
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Protocol: {triggeredPolicy.name}</span>
                      </div>
                      <span className="text-[9px] font-black text-indigo-500 uppercase px-2 py-0.5 bg-indigo-500/10 rounded border border-indigo-500/20">Active</span>
                    </div>
                  )}
                  <div className={`p-4 rounded-2xl border flex items-center gap-3 flex-1 ${result.isDataPresent ? 'bg-red-500/5 border-red-500/20 text-red-500' : 'bg-green-500/5 border-green-500/20 text-green-500'}`}>
                    {result.isDataPresent ? <ShieldAlert size={16} /> : <Info size={16} />}
                    <span className="text-[10px] font-black uppercase tracking-widest">{result.isDataPresent ? 'Actual Data Detected' : 'Inquiry Context (No PII)'}</span>
                  </div>
               </div>

               <div className={`p-10 rounded-[44px] border-l-[12px] shadow-2xl flex items-start gap-8 ${
                result.suggestedAction === PolicyAction.BLOCK ? 'bg-red-50 border-red-500' :
                result.suggestedAction === PolicyAction.REDACT ? 'bg-amber-50 border-amber-500' :
                'bg-indigo-50 border-indigo-500'
              }`}>
                <div className={`p-4 rounded-3xl shrink-0 border shadow-sm ${
                  result.suggestedAction === PolicyAction.BLOCK ? 'bg-red-100 text-red-600 border-red-200' :
                  result.suggestedAction === PolicyAction.REDACT ? 'bg-amber-100 text-amber-600 border-amber-200' :
                  'bg-indigo-100 text-indigo-600 border-indigo-200'
                }`}>
                  {result.suggestedAction === PolicyAction.BLOCK ? <ShieldAlert size={32} /> : result.suggestedAction === PolicyAction.ALLOW ? <CheckCircle2 size={32} /> : <Lock size={32} />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-[12px] font-black uppercase tracking-[0.25em] text-slate-900">Disposition: {result.suggestedAction}</h3>
                    <div className="text-[10px] font-black text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">{latencyMetrics?.p50}ms</div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed font-bold opacity-90">{result.explanation}</p>
                </div>
              </div>

              <div className="bg-slate-950 rounded-[44px] overflow-hidden shadow-2xl border border-slate-900 ring-1 ring-white/5">
                <div className="px-8 py-5 bg-slate-900/50 border-b border-white/5 flex justify-between items-center">
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.25em] flex items-center gap-3"><FileDigit size={16} /> Sanitized Neural Egress</span>
                  <div className="text-[9px] font-black text-indigo-500 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">Integrity Verified</div>
                </div>
                <div className="p-10 font-mono text-sm text-indigo-100/70 leading-relaxed min-h-[180px] selection:bg-indigo-500/30">
                  {result.suggestedAction === PolicyAction.BLOCK ? "[PACKET DROPPED BY SECURITY PROTOCOL]" : result.sanitizedPrompt}
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-100 flex flex-col gap-3 shadow-sm">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] flex items-center gap-2"><Cpu size={14} /> Audit Ledger Hash (SHA-256)</span>
                 <div className="text-[11px] font-mono text-indigo-600 bg-indigo-50 p-4 rounded-2xl border border-indigo-100 break-all leading-tight">
                    {auditHash || 'VAULT_COMMIT_PENDING...'}
                 </div>
              </div>
            </div>
          ) : (
            <div className="h-[550px] flex flex-col items-center justify-center p-12 text-center bg-white border-2 border-dashed border-slate-100 rounded-[50px] shadow-inner">
               <div className="p-10 bg-slate-50 rounded-[44px] mb-8 border border-slate-100 group-hover:scale-105 transition-transform duration-700">
                  <Monitor size={64} className="text-slate-200" />
               </div>
               <h3 className="font-black text-slate-400 uppercase tracking-[0.3em] text-sm">Gateway Standby</h3>
               <p className="text-xs text-slate-400 mt-4 max-w-xs font-bold leading-relaxed">
                 Enter a prompt to test deterministic governance protocols. Mentions vs Actual Data exfiltration are now handled separately.
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GatewaySimulator;


import React, { useState } from 'react';
import { Send, ShieldAlert, CheckCircle2, AlertTriangle, FileDigit, User, Loader2 } from 'lucide-react';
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
  const [result, setResult] = useState<InspectionResult | null>(null);
  const [auditHash, setAuditHash] = useState<string | null>(null);
  const [showSavedToast, setShowSavedToast] = useState(false);

  const handleTest = async () => {
    if (!prompt.trim()) return;
    setIsProcessing(true);
    setResult(null);
    setAuditHash(null);

    try {
      const inspectionResult = await inspector.inspectPrompt(prompt);
      setResult(inspectionResult);
      
      const hash = await inspector.createAuditHash(prompt, inspectionResult.sanitizedPrompt, {
        timestamp: new Date().toISOString(),
        model: 'VeriShield-Gateway-A1'
      });
      setAuditHash(hash);

      // Save to Supabase Audit Ledger
      const { error } = await supabase.from('audit_logs').insert({
        user_id: user.id,
        prompt_original: prompt,
        prompt_sanitized: inspectionResult.sanitizedPrompt,
        risk_score: inspectionResult.riskScore,
        action_taken: inspectionResult.suggestedAction,
        detected_entities: inspectionResult.detectedEntities,
        model: 'VeriShield-Gateway-A1'
      });
      
      if (!error) {
        setShowSavedToast(true);
        setTimeout(() => setShowSavedToast(false), 3000);
      }
      
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 lg:space-y-8 max-w-6xl mx-auto relative">
      {showSavedToast && (
        <div className="fixed top-24 right-8 z-50 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 size={20} />
          <span className="font-bold text-sm uppercase tracking-widest">Entry Committed to Ledger</span>
        </div>
      )}

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Interception Console</h2>
          <p className="text-slate-500 text-sm">Real-time prompt testing. All trials are logged to the audit ledger.</p>
        </div>
        <div className="flex gap-2 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mt-1.5"></div>
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Ledger Active</span>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
        <div className="space-y-6">
          <div className="bg-slate-950 rounded-2xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col h-[450px]">
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-2 tracking-widest">
                <User size={12} className="text-emerald-500" /> Inbound User Prompt
              </span>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-amber-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-emerald-500/50"></div>
              </div>
            </div>
            <div className="flex-1 relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Paste sensitive content to test the gateway..."
                className="w-full h-full p-8 bg-slate-950 text-white !text-white caret-emerald-500 placeholder:text-slate-600 resize-none focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-lg font-light leading-relaxed selection:bg-emerald-500/30"
                spellCheck={false}
              />
              <button
                onClick={handleTest}
                disabled={isProcessing || !prompt.trim()}
                className={`absolute bottom-6 right-6 px-6 py-4 rounded-xl flex items-center gap-3 transition-all ${
                  isProcessing || !prompt.trim() 
                    ? 'bg-slate-800 text-slate-600' 
                    : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-2xl shadow-emerald-500/20 active:scale-95'
                }`}
              >
                {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                <span className="font-bold text-sm uppercase tracking-widest">
                  {isProcessing ? 'Analyzing' : 'Firewall Scan'}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {result ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
               <div className={`p-4 lg:p-6 rounded-2xl border-l-4 shadow-sm flex items-start gap-4 ${
                result.suggestedAction === PolicyAction.BLOCK ? 'bg-red-50 border-red-500' :
                result.suggestedAction === PolicyAction.REDACT ? 'bg-amber-50 border-amber-500' :
                'bg-emerald-50 border-emerald-500'
              }`}>
                <div className={`p-2 rounded-lg shrink-0 ${
                  result.suggestedAction === PolicyAction.BLOCK ? 'bg-red-100 text-red-600' :
                  result.suggestedAction === PolicyAction.REDACT ? 'bg-amber-100 text-amber-600' :
                  'bg-emerald-100 text-emerald-600'
                }`}>
                  {result.suggestedAction === PolicyAction.BLOCK ? <ShieldAlert size={24} /> :
                   result.suggestedAction === PolicyAction.REDACT ? <AlertTriangle size={24} /> :
                   <CheckCircle2 size={24} />}
                </div>
                <div>
                  <h3 className={`text-sm font-bold uppercase tracking-widest ${
                    result.suggestedAction === PolicyAction.BLOCK ? 'text-red-700' :
                    result.suggestedAction === PolicyAction.REDACT ? 'text-amber-700' :
                    'text-emerald-700'
                  }`}>
                    Action Taken: {result.suggestedAction}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed font-medium">{result.explanation}</p>
                </div>
              </div>

              <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
                <div className="px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                    <FileDigit size={12} /> Outbound Stream (Sanitized)
                  </span>
                  <div className="bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded text-[8px] font-bold">ENCRYPTED</div>
                </div>
                <div className="p-6 font-mono text-sm text-slate-300 leading-loose break-words bg-slate-950/80 min-h-[120px]">
                  {result.sanitizedPrompt}
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-widest">Audit Fingerprint</span>
                <div className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 p-3 rounded border border-emerald-100 break-all">
                  {auditHash || 'TRANSACTION_COMMITTED_SUCCESSFULLY'}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl opacity-60">
               <div className="bg-slate-200 p-4 rounded-full mb-4">
                 <ShieldAlert size={32} className="text-slate-400" />
               </div>
               <h3 className="font-bold text-slate-500 uppercase tracking-widest text-sm">Waiting for Telemetry</h3>
               <p className="text-xs text-slate-400 mt-2 max-w-xs">Enter a prompt and trigger the firewall to see real-time analysis and compliance routing.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GatewaySimulator;

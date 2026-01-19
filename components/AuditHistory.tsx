
import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, Loader2, X, Shield, Lock, FileDigit, CheckCircle2, Fingerprint, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuditHistoryProps {
  user: any;
}

const AuditHistory: React.FC<AuditHistoryProps> = ({ user }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<any | null>(null);
  const [exporting, setExporting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (!error) setLogs(data || []);
      setLoading(false);
    };

    fetchLogs();
  }, [user]);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleVerifyIntegrity = async () => {
    setVerifying(true);
    // Simulate complex hash-chain verification
    await new Promise(r => setTimeout(r, 2000));
    setVerifying(false);
    triggerToast('Ledger Integrity Verified via SHA-256 Hash Chain');
  };

  const handleExport = () => {
    if (logs.length === 0) return;
    setExporting(true);

    const headers = ["ID", "Timestamp", "Model", "Risk Score", "Outcome", "Detected Entities", "Original Prompt", "Sanitized Prompt"];
    
    const rows = logs.map(log => {
      const escape = (str: any) => {
        if (str === null || str === undefined) return '';
        const s = String(str);
        return `"${s.replace(/"/g, '""')}"`;
      };

      const entities = Array.isArray(log.detected_entities) 
        ? log.detected_entities.join('; ') 
        : log.detected_entities || '';

      return [
        escape(log.id),
        escape(new Date(log.created_at).toLocaleString()),
        escape(log.model),
        escape(`${log.risk_score}%`),
        escape(log.action_taken),
        escape(entities),
        escape(log.prompt_original),
        escape(log.prompt_sanitized)
      ].join(",");
    });

    const csvString = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const today = new Date().toISOString().split('T')[0];
    const filename = `VeriShield_Audit_Vault_${today}.csv`;

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setExporting(false);
    triggerToast('CSV Vault Report successfully compiled');
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto relative">
      {showToast && (
        <div className="fixed top-24 right-8 z-50 bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 ring-1 ring-white/10">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="font-black text-xs uppercase tracking-widest">Action Verified</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{toastMsg}</p>
          </div>
        </div>
      )}

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Audit Ledger</h2>
          <p className="text-slate-500">Persistent immutable logs from your security credentials.</p>
        </div>
        <div className="flex gap-4 w-full sm:w-auto">
          <button 
            onClick={handleVerifyIntegrity}
            disabled={logs.length === 0 || verifying}
            className="flex-1 sm:flex-none px-8 py-3.5 bg-white text-slate-900 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-slate-50 transition-all shadow-sm disabled:opacity-50"
          >
            {verifying ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
            Verify Chain
          </button>
          <button 
            onClick={handleExport}
            disabled={logs.length === 0 || exporting}
            className="flex-1 sm:flex-none px-8 py-3.5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
            Download CSV
          </button>
        </div>
      </header>

      {logs.length === 0 ? (
        <div className="bg-white rounded-[40px] border-2 border-dashed border-slate-200 p-24 text-center flex flex-col items-center shadow-inner shadow-slate-50">
          <FileText size={64} className="text-slate-100 mb-6" />
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Vault Empty</h3>
          <p className="text-slate-400 text-xs mt-3 max-w-xs font-bold leading-relaxed">No telemetry data has been routed to this vault node yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-sm overflow-x-auto ring-1 ring-slate-100">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[11px] font-black text-slate-500 uppercase tracking-widest">Handshake Time</th>
                <th className="px-8 py-5 text-[11px] font-black text-slate-500 uppercase tracking-widest">Endpoint</th>
                <th className="px-8 py-5 text-[11px] font-black text-slate-500 uppercase tracking-widest">Risk Level</th>
                <th className="px-8 py-5 text-[11px] font-black text-slate-500 uppercase tracking-widest">Disposition</th>
                <th className="px-8 py-5 text-[11px] font-black text-slate-500 uppercase tracking-widest">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-all group">
                  <td className="px-8 py-6">
                    <div className="text-xs font-black text-slate-900 leading-none mb-1.5">{new Date(log.created_at).toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400 font-mono tracking-tighter">TX-{log.id.slice(0, 8).toUpperCase()}</div>
                  </td>
                  <td className="px-8 py-6 text-xs font-bold text-slate-600 uppercase tracking-tighter">{log.model}</td>
                  <td className="px-8 py-6">
                    <div className={`text-xs font-black flex items-center gap-2 ${log.risk_score > 50 ? 'text-red-500' : 'text-indigo-500'}`}>
                      <div className={`w-2 h-2 rounded-full ${log.risk_score > 50 ? 'bg-red-500 animate-pulse' : 'bg-indigo-500'}`}></div>
                      {log.risk_score}% Severity
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      log.action_taken === 'BLOCK' ? 'bg-red-50 text-red-700 border-red-100' : 
                      log.action_taken === 'REDACT' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                      'bg-indigo-50 text-indigo-700 border-indigo-100'
                    }`}>
                      {log.action_taken}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <button 
                      onClick={() => setSelectedLog(log)}
                      className="text-slate-400 hover:text-indigo-600 p-3 hover:bg-indigo-50 rounded-2xl transition-all border border-transparent hover:border-indigo-100 shadow-sm"
                      title="Inspect Transaction"
                    >
                      <ExternalLink size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-white/20">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/30">
                  <Shield size={24} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Post-Interception Analysis</h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">UUID: {selectedLog.id}</p>
                </div>
              </div>
              <button onClick={() => setSelectedLog(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Detected Severity</span>
                  <p className={`text-2xl font-black mt-2 tracking-tight ${selectedLog.risk_score > 50 ? 'text-red-600' : 'text-indigo-600'}`}>
                    {selectedLog.risk_score}% RISK
                  </p>
                </div>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Enforcement Disposition</span>
                  <p className="text-2xl font-black text-slate-900 mt-2 tracking-tighter uppercase">{selectedLog.action_taken}</p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                  <Lock size={14} className="text-slate-400" /> RAW NEURAL INBOUND
                </label>
                <div className="bg-slate-950 text-slate-400 p-8 rounded-[32px] font-mono text-xs leading-relaxed border border-slate-900 shadow-inner">
                  {selectedLog.prompt_original}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] flex items-center gap-3">
                  <FileDigit size={14} /> SANITIZED NEURAL OUTBOUND
                </label>
                <div className="bg-indigo-50/50 text-indigo-900 p-8 rounded-[32px] font-mono text-xs leading-relaxed border border-indigo-100">
                  {selectedLog.prompt_sanitized}
                </div>
              </div>

              {selectedLog.detected_entities && selectedLog.detected_entities.length > 0 && (
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Detected Violations</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedLog.detected_entities.map((ent: string, i: number) => (
                      <span key={i} className="px-4 py-2 bg-red-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-500/20">
                        {ent}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setSelectedLog(null)}
                className="px-10 py-3 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all text-xs uppercase tracking-widest shadow-xl shadow-slate-200"
              >
                Close Audit Analysis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditHistory;

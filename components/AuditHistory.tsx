
import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, Loader2, X, Shield, Lock, FileDigit, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuditHistoryProps {
  user: any;
}

const AuditHistory: React.FC<AuditHistoryProps> = ({ user }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<any | null>(null);
  const [exporting, setExporting] = useState(false);
  const [showToast, setShowToast] = useState(false);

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

  const handleExport = () => {
    if (logs.length === 0) return;
    setExporting(true);

    // CSV Construction
    const headers = ["ID", "Timestamp", "Model", "Risk Score", "Outcome", "Detected Entities", "Original Prompt", "Sanitized Prompt"];
    
    const rows = logs.map(log => {
      // Escape quotes for CSV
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
    
    // Create filename with today's date
    const today = new Date().toISOString().split('T')[0];
    const filename = `VeriShield_Audit_Ledger_${today}.csv`;

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setExporting(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-emerald-500" size={32} />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto relative">
      {showToast && (
        <div className="fixed top-24 right-8 z-50 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 size={20} />
          <span className="font-bold text-sm uppercase tracking-widest">Excel Report Exported</span>
        </div>
      )}

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Audit Ledger</h2>
          <p className="text-slate-500">Persistent interaction logs from your account.</p>
        </div>
        <button 
          onClick={handleExport}
          disabled={logs.length === 0 || exporting}
          className="px-6 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {exporting ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
          Export History
        </button>
      </header>

      {logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-20 text-center flex flex-col items-center">
          <FileText size={48} className="text-slate-200 mb-4" />
          <h3 className="text-lg font-bold text-slate-400 uppercase tracking-widest">No Logs Found</h3>
          <p className="text-slate-400 text-sm mt-1">Start a trial in the Gateway to generate compliance entries.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Timestamp</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Model</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Risk Score</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Outcome</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-all">
                  <td className="px-6 py-5">
                    <div className="text-xs font-bold text-slate-900">{new Date(log.created_at).toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400 font-mono truncate w-32">{log.id}</div>
                  </td>
                  <td className="px-6 py-5 text-xs font-bold text-slate-700">{log.model}</td>
                  <td className="px-6 py-5">
                    <div className={`text-xs font-bold ${log.risk_score > 50 ? 'text-red-500' : 'text-emerald-500'}`}>
                      {log.risk_score}%
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      log.action_taken === 'BLOCK' ? 'bg-red-50 text-red-700' : 
                      log.action_taken === 'REDACT' ? 'bg-amber-50 text-amber-700' : 
                      'bg-emerald-50 text-emerald-700'
                    }`}>
                      {log.action_taken}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <button 
                      onClick={() => setSelectedLog(log)}
                      className="text-slate-400 hover:text-emerald-600 p-2 hover:bg-emerald-50 rounded-lg transition-all"
                      title="Inspect Transaction"
                    >
                      <ExternalLink size={16} />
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
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500 p-2 rounded-lg text-white">
                  <Shield size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Transaction Analysis</h3>
                  <p className="text-[10px] text-slate-500 font-mono">TXID: {selectedLog.id}</p>
                </div>
              </div>
              <button onClick={() => setSelectedLog(null)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Risk Level</span>
                  <p className={`text-xl font-bold mt-1 ${selectedLog.risk_score > 50 ? 'text-red-500' : 'text-emerald-500'}`}>
                    {selectedLog.risk_score}% Severity
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enforced Action</span>
                  <p className="text-xl font-bold text-slate-900 mt-1 uppercase tracking-tighter">{selectedLog.action_taken}</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Lock size={12} /> Original Intercepted Content
                </label>
                <div className="bg-slate-950 text-slate-300 p-6 rounded-2xl font-mono text-sm leading-relaxed border border-slate-800">
                  {selectedLog.prompt_original}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                  <FileDigit size={12} /> Sanitized Outbound Content
                </label>
                <div className="bg-emerald-50 text-emerald-900 p-6 rounded-2xl font-mono text-sm leading-relaxed border border-emerald-100">
                  {selectedLog.prompt_sanitized}
                </div>
              </div>

              {selectedLog.detected_entities && selectedLog.detected_entities.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Detected Compliance Issues</label>
                  <div className="flex flex-wrap gap-2">
                    {selectedLog.detected_entities.map((ent: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-red-50 text-red-600 border border-red-100 rounded-full text-[10px] font-bold uppercase tracking-tight">
                        {ent}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setSelectedLog(null)}
                className="px-6 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all text-sm"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditHistory;

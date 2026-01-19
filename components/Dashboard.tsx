
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ShieldAlert, ShieldCheck, Activity, Database, Loader2, Cpu, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

const RISK_COLORS = ['#6366f1', '#f59e0b', '#ef4444', '#7c3aed'];

interface DashboardProps {
  user: any;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRequests: 0,
    blockedRequests: 0,
    redactedRequests: 0,
    avgRisk: 0,
    riskDistribution: [
      { name: 'Low', value: 0 },
      { name: 'Medium', value: 0 },
      { name: 'High', value: 0 },
      { name: 'Critical', value: 0 },
    ],
    modelUsage: [] as { name: string; value: number }[]
  });

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('audit_logs')
          .select('*')
          .eq('user_id', user.id);

        if (error) throw error;

        const logData = data || [];
        const total = logData.length;
        const blocked = logData.filter(log => log.action_taken === 'BLOCK').length;
        const redacted = logData.filter(log => log.action_taken === 'REDACT').length;
        
        const riskDist = [
          { name: 'Low', value: logData.filter(l => l.risk_score <= 25).length || 0 },
          { name: 'Medium', value: logData.filter(l => l.risk_score > 25 && l.risk_score <= 50).length || 0 },
          { name: 'High', value: logData.filter(l => l.risk_score > 50 && l.risk_score <= 75).length || 0 },
          { name: 'Critical', value: logData.filter(l => l.risk_score > 75).length || 0 },
        ];

        const modelsMap: Record<string, number> = {};
        logData.forEach(log => {
          const m = log.model || 'Secure Gateway';
          modelsMap[m] = (modelsMap[m] || 0) + 1;
        });
        const modelUsage = Object.entries(modelsMap)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

        setStats({
          totalRequests: total,
          blockedRequests: blocked,
          redactedRequests: redacted,
          avgRisk: total > 0 ? Math.round(logData.reduce((acc, curr) => acc + curr.risk_score, 0) / total) : 0,
          riskDistribution: riskDist,
          modelUsage: modelUsage
        });
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user.id]);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  const maxModelUsage = Math.max(...stats.modelUsage.map(m => m.value), 1);
  const hasData = stats.totalRequests > 0;

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Security Intelligence</h2>
          <p className="text-slate-500 text-sm font-medium">Global telemetry from protected neural endpoints.</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-4 py-2 rounded-full border border-slate-200 shadow-sm">
          <Lock size={12} className="text-indigo-500" /> Vault Node: Active
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {[
          { label: 'Intercepted', value: stats.totalRequests, icon: <Activity size={20} />, color: 'blue' },
          { label: 'Blocked', value: stats.blockedRequests, icon: <ShieldAlert size={20} />, color: 'red' },
          { label: 'Redacted', value: stats.redactedRequests, icon: <ShieldCheck size={20} />, color: 'indigo' },
          { label: 'Avg Severity', value: `${stats.avgRisk}%`, icon: <Database size={20} />, color: 'slate' }
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 transition-all hover:shadow-xl hover:shadow-slate-200/40">
            <div className={`p-3 rounded-2xl w-fit mb-4 border ${
              item.color === 'blue' ? 'bg-blue-50 text-blue-600 border-blue-100' :
              item.color === 'red' ? 'bg-red-50 text-red-600 border-red-100' :
              item.color === 'indigo' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
              'bg-slate-50 text-slate-600 border-slate-100'
            }`}>
              {item.icon}
            </div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">{item.label}</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1 tracking-tight">{item.value.toLocaleString()}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex flex-col h-[550px]">
          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-6 flex items-center gap-2">
            <ShieldAlert size={14} className="text-red-500" /> Risk Classification
          </h4>
          <div className="flex-1 w-full relative min-h-0 flex items-center justify-center">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={125}
                    paddingAngle={0}
                    dataKey="value"
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {stats.riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={RISK_COLORS[index % RISK_COLORS.length]} className="hover:opacity-90 transition-opacity cursor-pointer focus:outline-none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontSize: '12px', fontWeight: 'bold', padding: '16px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em', paddingTop: '30px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm italic space-y-4">
                <ShieldAlert size={64} className="opacity-5" />
                <span className="font-black tracking-widest uppercase text-[10px] opacity-40 text-center leading-relaxed"> Handshake Pending...<br/>Waiting for Risk Telemetry </span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-8">
            {stats.riskDistribution.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-2xl border border-slate-100 group hover:border-indigo-100 transition-colors">
                <div className="w-2.5 h-2.5 rounded-full shadow-sm shrink-0" style={{ backgroundColor: RISK_COLORS[index % RISK_COLORS.length] }}></div>
                <div className="flex-1 overflow-hidden">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter block">{entry.name} Severity</span>
                  <span className="text-sm font-black text-slate-800">{entry.value} Intercepts</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 h-[550px] flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em]">Neural Load Analysis</h4>
            <div className="bg-indigo-50 px-4 py-2 rounded-full text-[10px] font-black text-indigo-600 flex items-center gap-2 border border-indigo-100 shadow-sm animate-pulse">
              <Cpu size={14} /> SYSTEM LIVE
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-3 space-y-8 custom-scrollbar">
            {stats.modelUsage.length > 0 ? (
              stats.modelUsage.map((model, idx) => (
                <div key={idx} className="space-y-3 group cursor-default">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-black text-slate-800 tracking-tight truncate pr-4 max-w-[200px]" title={model.name}>
                      {model.name}
                    </span>
                    <span className="text-[9px] font-mono font-black text-indigo-600 bg-indigo-50/50 px-3 py-1 rounded-lg border border-indigo-100/50">
                      {model.value.toLocaleString()} TRANS
                    </span>
                  </div>
                  <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100/50 shadow-inner">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                      style={{ width: `${(model.value / maxModelUsage) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm italic space-y-4">
                 <Cpu size={64} className="opacity-5" />
                 <span className="font-black tracking-widest uppercase text-[10px] opacity-40">Awaiting Load Metrics...</span>
              </div>
            )}
          </div>
          
          <div className="pt-6 border-t border-slate-100 mt-6 flex justify-between items-center">
             <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Aggregate tokenization verified.</p>
             <ShieldCheck size={16} className="text-indigo-400" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

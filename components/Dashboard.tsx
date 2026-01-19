
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ShieldAlert, ShieldCheck, Activity, Database, Loader2, Cpu } from 'lucide-react';
import { supabase } from '../lib/supabase';

const RISK_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#7c3aed'];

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
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching dashboard stats:', error);
        setLoading(false);
        return;
      }

      const total = data.length;
      const blocked = data.filter(log => log.action_taken === 'BLOCK').length;
      const redacted = data.filter(log => log.action_taken === 'REDACT').length;
      
      const riskDist = [
        { name: 'Low', value: data.filter(l => l.risk_score <= 25).length },
        { name: 'Medium', value: data.filter(l => l.risk_score > 25 && l.risk_score <= 50).length },
        { name: 'High', value: data.filter(l => l.risk_score > 50 && l.risk_score <= 75).length },
        { name: 'Critical', value: data.filter(l => l.risk_score > 75).length },
      ];

      // Group by model
      const modelsMap: Record<string, number> = {};
      data.forEach(log => {
        const m = log.model || 'Unknown Gateway';
        modelsMap[m] = (modelsMap[m] || 0) + 1;
      });
      const modelUsage = Object.entries(modelsMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

      setStats({
        totalRequests: total,
        blockedRequests: blocked,
        redactedRequests: redacted,
        avgRisk: total > 0 ? Math.round(data.reduce((acc, curr) => acc + curr.risk_score, 0) / total) : 0,
        riskDistribution: riskDist,
        modelUsage: modelUsage
      });
      
      setLoading(false);
    };

    fetchStats();
  }, [user.id]);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-emerald-500" size={32} />
      </div>
    );
  }

  const maxModelUsage = Math.max(...stats.modelUsage.map(m => m.value), 1);

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <header>
        <h2 className="text-2xl font-bold text-slate-900">Security Governance</h2>
        <p className="text-slate-500 text-sm">Real-time telemetry from all connected AI interfaces.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
              <Activity size={20} />
            </div>
          </div>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">Total Requests</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.totalRequests.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-red-50 p-2 rounded-lg text-red-600">
              <ShieldAlert size={20} />
            </div>
          </div>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">Violations</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.blockedRequests.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600">
              <ShieldCheck size={20} />
            </div>
          </div>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">Redacted</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.redactedRequests.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-slate-50 p-2 rounded-lg text-slate-600">
              <Database size={20} />
            </div>
          </div>
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">Avg Risk Score</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{stats.avgRisk}%</h3>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Risk Distribution - Fixed to full donut */}
        <div className="bg-white p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[450px]">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 w-full">Risk Distribution</h4>
          <div className="flex-1 w-full min-h-0">
            {stats.totalRequests > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats.riskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={RISK_COLORS[index % RISK_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm italic space-y-2">
                <ShieldAlert size={32} className="opacity-20" />
                <span>No telemetry data detected.</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-6 mt-4">
            {stats.riskDistribution.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_COLORS[index % RISK_COLORS.length] }}></div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Model Usage - Fixed Leaderboard View */}
        <div className="bg-white p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 h-[450px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Gateway Model Usage</h4>
            <div className="bg-slate-50 px-2 py-1 rounded text-[10px] font-bold text-slate-500 flex items-center gap-1 uppercase tracking-tight">
              <Cpu size={12} /> Live Traffic
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-6">
            {stats.modelUsage.length > 0 ? (
              stats.modelUsage.map((model, idx) => (
                <div key={idx} className="space-y-2 group">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-slate-700 truncate pr-4 max-w-[200px] lg:max-w-[280px]" title={model.name}>
                      {model.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-600 tabular-nums">
                      {model.value} calls
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                      style={{ width: `${(model.value / maxModelUsage) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm italic space-y-2">
                 <Cpu size={32} className="opacity-20" />
                 <span>No model interactions logged.</span>
              </div>
            )}
          </div>
          
          <div className="pt-4 border-t border-slate-50 mt-4">
             <p className="text-[10px] text-slate-400 italic">Values represent the volume of processed tokens and prompt handshakes.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

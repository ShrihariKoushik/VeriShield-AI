
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import GatewaySimulator from './components/GatewaySimulator';
import PolicyEditor from './components/PolicyEditor';
import AuditHistory from './components/AuditHistory';
import ConnectivityHub from './components/ConnectivityHub';
import Guide from './components/Guide';
import Login from './components/Login';
import { Shield, Bell, Menu, LogOut, Loader2, X, AlertCircle, Info } from 'lucide-react';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState([
    { id: 1, type: 'alert', message: 'Unauthorized prompt attempt blocked', time: '2m ago' },
    { id: 2, type: 'info', message: 'Gateway Node SG-PROX-01 updated', time: '1h ago' },
    { id: 3, type: 'info', message: 'System healthy. No bypass detected.', time: '4h ago' },
  ]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      subscription.unsubscribe();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-500" size={48} />
      </div>
    );
  }

  if (!session) {
    return <Login onLogin={(s) => setSession(s)} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={session.user} />;
      case 'gateway':
        return <GatewaySimulator user={session.user} />;
      case 'policies':
        return <PolicyEditor user={session.user} />;
      case 'audit':
        return <AuditHistory user={session.user} />;
      case 'guide':
        return <Guide />;
      case 'settings':
        return <ConnectivityHub />;
      default:
        return <Dashboard user={session.user} />;
    }
  };

  return (
    <div className="h-screen bg-[#f8fafc] flex overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      <main className="flex-1 lg:ml-64 h-full flex flex-col transition-all overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-100 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-40 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-50 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <div className="relative w-full max-w-xs md:max-w-md hidden sm:block text-slate-400 text-[10px] font-bold uppercase tracking-widest">
               Gateway: <span className="text-indigo-600">SG-PROX-V2.01</span>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-6 relative">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
              <Shield size={14} />
              <span className="text-[10px] font-bold uppercase tracking-tight">Vault Protocol: Active</span>
            </div>
            
            <div className="relative" ref={notificationRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-lg transition-colors ${showNotifications ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <Bell size={20} />
                {notifications.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white"></span>}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-4 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h4 className="font-bold text-slate-900 text-sm">Security Alerts</h4>
                    <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-900"><X size={16} /></button>
                  </div>
                  <div className="divide-y divide-slate-50 max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map(n => (
                        <div key={n.id} className="p-4 hover:bg-slate-50 transition-all flex gap-3">
                          <div className={`mt-0.5 ${n.type === 'alert' ? 'text-red-500' : 'text-indigo-500'}`}>
                            {n.type === 'alert' ? <AlertCircle size={16} /> : <Info size={16} />}
                          </div>
                          <div>
                            <p className="text-xs text-slate-900 font-medium leading-tight">{n.message}</p>
                            <p className="text-[10px] text-slate-400 mt-1 font-bold">{n.time}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                        All systems clear
                      </div>
                    )}
                  </div>
                  <div className="p-3 border-t border-slate-50 text-center">
                    <button 
                      onClick={() => setNotifications([])}
                      className="text-[10px] font-bold uppercase text-indigo-600 tracking-widest hover:underline"
                    >
                      Dismiss All Alerts
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pl-2 lg:pl-6 border-l border-slate-100">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-900 leading-none">{session.user.email?.split('@')[0]}</p>
                <p className="text-[9px] text-indigo-500 uppercase font-bold tracking-tighter">Verified Identity</p>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {renderContent()}
        </div>

        <footer className="px-4 lg:px-8 py-4 bg-white border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left shrink-0">
          <p className="text-[9px] text-slate-400 font-medium uppercase tracking-[0.2em]">VeriShield Security Layer v2.5.0</p>
          <div className="flex gap-4">
            <span className="text-[9px] text-indigo-500 font-bold flex items-center gap-1 uppercase tracking-tighter">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div> End-to-End Encryption Enabled
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;

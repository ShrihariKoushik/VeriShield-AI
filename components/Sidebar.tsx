
import React from 'react';
import { Shield, X, UserCheck, ShieldCheck } from 'lucide-react';
import { NAV_ITEMS } from '../constants';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, onClose }) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[60] lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={`
        fixed left-0 top-0 h-screen bg-slate-950 text-white flex flex-col z-[70] transition-transform duration-300 ease-in-out
        w-64 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} border-r border-slate-900
      `}>
        <div className="p-6 flex items-center justify-between border-b border-slate-900 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl shrink-0 shadow-lg shadow-indigo-600/20">
              <Shield size={22} className="text-white" />
            </div>
            <div className="overflow-hidden">
              <h1 className="font-bold text-base leading-tight truncate tracking-tight">VeriShield AI</h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Security Layer</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-500 hover:text-white">
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 mt-6 px-4 overflow-y-auto scrollbar-hide">
          <ul className="space-y-1.5 pb-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    setActiveTab(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm ${
                    activeTab === item.id
                      ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-inner shadow-indigo-500/5'
                      : 'text-slate-500 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <div className={activeTab === item.id ? 'text-indigo-500' : 'text-slate-600'}>
                    {item.icon}
                  </div>
                  <span className="font-bold tracking-tight">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-6 border-t border-slate-900 shrink-0">
          <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-800 shadow-xl">
            <div className="flex justify-between items-center mb-2">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Compliance</p>
              <div className="flex items-center gap-1 text-indigo-500">
                <ShieldCheck size={12} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 w-[94%] shadow-[0_0_8px_rgba(79,70,229,0.5)]"></div>
              </div>
              <span className="text-xs font-black text-indigo-400">94%</span>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2">
              <UserCheck size={14} className="text-slate-600" />
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">Enterprise Tier Verified</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;

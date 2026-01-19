
import React, { useState, useMemo } from 'react';
import { Plus, Search, Filter, ShieldCheck, ShieldAlert, Edit2, Trash2, X, ChevronRight, Lock, FilterX, ChevronDown } from 'lucide-react';
import { INITIAL_POLICIES } from '../constants';
import { PolicyAction, SecurityPolicy } from '../types';

interface PolicyEditorProps {
  user: any;
}

const PolicyEditor: React.FC<PolicyEditorProps> = ({ user }) => {
  const [policies, setPolicies] = useState<SecurityPolicy[]>(INITIAL_POLICIES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<SecurityPolicy | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<PolicyAction | 'ALL'>('ALL');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  const [formData, setFormData] = useState<Partial<SecurityPolicy>>({
    name: '',
    description: '',
    dataType: 'General PII',
    action: PolicyAction.BLOCK,
    enabled: true,
    priority: 1
  });

  const filteredPolicies = useMemo(() => {
    return policies.filter(p => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = p.name.toLowerCase().includes(query) || 
                           p.dataType.toLowerCase().includes(query) ||
                           p.description.toLowerCase().includes(query);
      const matchesAction = filterAction === 'ALL' || p.action === filterAction;
      return matchesSearch && matchesAction;
    }).sort((a, b) => a.priority - b.priority);
  }, [policies, searchQuery, filterAction]);

  const handleOpenModal = (policy?: SecurityPolicy) => {
    if (policy) {
      setEditingPolicy(policy);
      setFormData({
        name: policy.name,
        description: policy.description,
        dataType: policy.dataType,
        action: policy.action,
        enabled: policy.enabled,
        priority: policy.priority
      });
    } else {
      setEditingPolicy(null);
      setFormData({
        name: '',
        description: '',
        dataType: 'General PII',
        action: PolicyAction.BLOCK,
        enabled: true,
        priority: policies.length + 1
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name) return;

    if (editingPolicy) {
      setPolicies(prev => prev.map(p => p.id === editingPolicy.id ? { ...p, ...formData } as SecurityPolicy : p));
    } else {
      const newPolicy: SecurityPolicy = {
        id: `p${Date.now()}`,
        ...formData
      } as SecurityPolicy;
      setPolicies(prev => [...prev, newPolicy]);
    }
    setIsModalOpen(false);
  };

  const togglePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p));
  };

  const deletePolicy = (id: string) => {
    if (confirm('Are you sure you want to remove this governance protocol? This action is immutable once committed.')) {
      setPolicies(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto relative min-h-[80vh]">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Governance Engine</h2>
          <p className="text-slate-500 font-medium">Configure regulatory and defensive neural routing protocols.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="w-full sm:w-auto bg-slate-900 text-white px-8 py-4 rounded-[22px] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl shadow-slate-300 flex items-center justify-center gap-3 active:scale-[0.98]"
        >
          <Plus size={18} /> Deploy Protocol
        </button>
      </header>

      <div className="bg-white p-5 rounded-[28px] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-stretch md:items-center relative z-20">
        <div className="relative flex-1">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vault protocols by entity, name, or metadata..."
            className="w-full pl-14 pr-6 py-4 bg-slate-50 border-slate-100 border-2 rounded-[20px] focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold placeholder:text-slate-400 transition-all"
          />
        </div>
        <div className="flex gap-2 relative">
          <button 
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            className={`px-6 py-4 border-2 rounded-[20px] text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all ${filterAction !== 'ALL' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-600'}`}
          >
            <Filter size={18} /> {filterAction === 'ALL' ? 'System Filters' : `Action: ${filterAction}`} <ChevronDown size={14} className={showFilterDropdown ? 'rotate-180 transition-transform' : 'transition-transform'} />
          </button>
          
          {showFilterDropdown && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2">
              <div className="p-2 space-y-1">
                {(['ALL', PolicyAction.BLOCK, PolicyAction.REDACT, PolicyAction.ALLOW] as const).map((action) => (
                  <button
                    key={action}
                    onClick={() => {
                      setFilterAction(action);
                      setShowFilterDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors ${filterAction === action ? 'bg-indigo-50 text-indigo-600' : 'hover:bg-slate-50 text-slate-500'}`}
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(searchQuery || filterAction !== 'ALL') && (
            <button 
              onClick={() => { setSearchQuery(''); setFilterAction('ALL'); }}
              className="px-6 py-4 border-2 border-red-100 bg-red-50 text-red-600 rounded-[20px] text-[10px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-red-100 transition-all"
            >
              <FilterX size={18} /> Clear
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 relative z-10">
        {filteredPolicies.length > 0 ? filteredPolicies.map((policy) => (
          <div key={policy.id} className={`group bg-white rounded-[32px] border transition-all duration-500 ${policy.enabled ? 'border-slate-100 opacity-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/40' : 'border-slate-50 opacity-60 bg-slate-50/50'}`}>
            <div className="p-6 lg:p-8 flex flex-col lg:flex-row items-center gap-8">
              <div className={`p-6 rounded-[24px] border shadow-sm ${
                policy.action === PolicyAction.BLOCK ? 'bg-red-50 text-red-600 border-red-100' :
                policy.action === PolicyAction.REDACT ? 'bg-amber-50 text-amber-600 border-amber-100' :
                'bg-indigo-50 text-indigo-600 border-indigo-100'
              }`}>
                {policy.action === PolicyAction.BLOCK ? <ShieldAlert size={36} /> : <ShieldCheck size={36} />}
              </div>

              <div className="flex-1 text-center lg:text-left">
                <div className="flex flex-col lg:flex-row items-center gap-3 mb-2">
                  <h4 className="font-black text-slate-900 text-xl tracking-tight">{policy.name}</h4>
                  <span className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-[0.15em] ${
                    policy.action === PolicyAction.BLOCK ? 'bg-red-500 text-white' :
                    policy.action === PolicyAction.REDACT ? 'bg-amber-500 text-white' :
                    'bg-indigo-500 text-white'
                  }`}>
                    {policy.action}
                  </span>
                </div>
                <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-2xl">{policy.description}</p>
                <div className="flex flex-wrap justify-center lg:justify-start items-center gap-6 mt-6 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
                  <span className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${policy.enabled ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'bg-slate-300'}`}></div> PRIORITY: {policy.priority}</span>
                  <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-slate-200"></div> ENTITY: {policy.dataType}</span>
                </div>
              </div>

              <div className="flex items-center gap-8 border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-10 w-full lg:w-auto justify-center lg:justify-end">
                <div className="flex flex-col items-center lg:items-end gap-3 pr-8">
                  <span className={`text-[9px] font-black uppercase tracking-[0.25em] ${policy.enabled ? 'text-indigo-600' : 'text-slate-400'}`}>
                    {policy.enabled ? 'ACTIVE' : 'VAULTED'}
                  </span>
                  <button 
                    onClick={() => togglePolicy(policy.id)}
                    className={`w-14 h-7 rounded-full transition-all relative ${policy.enabled ? 'bg-indigo-600 shadow-lg shadow-indigo-600/30' : 'bg-slate-200'}`}
                  >
                    <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-sm ${policy.enabled ? 'left-8' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleOpenModal(policy)}
                    className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all border border-transparent hover:border-indigo-100"
                  >
                    <Edit2 size={20} />
                  </button>
                  <button 
                    onClick={() => deletePolicy(policy.id)}
                    className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all border border-transparent hover:border-red-100"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-[40px] border-2 border-dashed border-slate-200 p-24 text-center flex flex-col items-center justify-center shadow-inner shadow-slate-50/50">
             <div className="bg-slate-50 p-8 rounded-full mb-6 border border-slate-100">
               <Search size={48} className="text-slate-200" />
             </div>
             <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Protocol Match Failed</h3>
             <p className="text-slate-400 text-xs mt-3 max-w-xs font-bold leading-relaxed">Try refining your search terms or clearing the system filters to identify governance layers.</p>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-[44px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-white/10 my-8">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/30">
                  <Lock size={20} />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">{editingPolicy ? 'Modify Deployment' : 'Deploy Protocol'}</h3>
                  <p className="text-[9px] font-black text-slate-400 uppercase mt-0.5 tracking-tighter">Governance Engine Configurator</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Protocol Name</label>
                <input 
                  type="text" 
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[22px] focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 font-bold placeholder:text-slate-300"
                  placeholder="e.g., Financial PII Redaction Tier 1"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Logic Brief</label>
                <textarea 
                  value={formData.description || ''}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-[22px] focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none h-28 text-slate-700 font-medium leading-relaxed"
                  placeholder="Define the defensive scope of this security protocol layer..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Routing Action</label>
                  <select 
                    value={formData.action || PolicyAction.BLOCK}
                    onChange={(e) => setFormData({...formData, action: e.target.value as PolicyAction})}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[22px] focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 font-black text-xs uppercase tracking-widest appearance-none"
                  >
                    <option value={PolicyAction.BLOCK}>BLOCK</option>
                    <option value={PolicyAction.REDACT}>REDACT</option>
                    <option value={PolicyAction.ALLOW}>ALLOW</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-1">Target Entity</label>
                  <input 
                    type="text" 
                    value={formData.dataType || ''}
                    onChange={(e) => setFormData({...formData, dataType: e.target.value})}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[22px] focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 font-bold"
                    placeholder="e.g., Financial PII"
                  />
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-4">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-10 py-4 bg-white text-slate-500 font-black rounded-[22px] border-2 border-slate-100 hover:bg-slate-100 transition-all text-[11px] uppercase tracking-widest"
              >
                Discard
              </button>
              <button 
                onClick={handleSave}
                className="px-10 py-4 bg-indigo-600 text-white font-black rounded-[22px] hover:bg-indigo-500 shadow-2xl shadow-indigo-600/40 transition-all text-[11px] uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95"
              >
                {editingPolicy ? 'Update Protocol' : 'Deploy Protocol'} <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PolicyEditor;

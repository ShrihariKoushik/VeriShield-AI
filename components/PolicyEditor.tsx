
import React, { useState } from 'react';
import { Plus, Search, Filter, ShieldCheck, ShieldAlert, Edit2, Trash2, Power, X, ChevronRight } from 'lucide-react';
import { INITIAL_POLICIES } from '../constants';
import { PolicyAction, SecurityPolicy } from '../types';

interface PolicyEditorProps {
  user: any;
}

const PolicyEditor: React.FC<PolicyEditorProps> = ({ user }) => {
  const [policies, setPolicies] = useState<SecurityPolicy[]>(INITIAL_POLICIES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<SecurityPolicy | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<SecurityPolicy>>({
    name: '',
    description: '',
    dataType: 'PII',
    action: PolicyAction.BLOCK,
    enabled: true,
    priority: 1
  });

  const handleOpenModal = (policy?: SecurityPolicy) => {
    if (policy) {
      // SET EXISTING VALUES FOR EDITING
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
      // SET DEFAULTS FOR NEW POLICY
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
    if (confirm('Are you sure you want to remove this governance policy?')) {
      setPolicies(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto relative">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Governance Policy Engine</h2>
          <p className="text-slate-500">Configure global security and data localization rules.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-3 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
        >
          <Plus size={20} /> New Policy
        </button>
      </header>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-4 top-3 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search policies by name, type, or action..."
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-0 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-slate-50">
            <Filter size={18} /> Filters
          </button>
        </div>
      </div>

      {/* Policy List */}
      <div className="grid grid-cols-1 gap-4">
        {policies.map((policy) => (
          <div key={policy.id} className={`group bg-white rounded-2xl border transition-all duration-300 ${policy.enabled ? 'border-slate-200 opacity-100 shadow-sm' : 'border-slate-100 opacity-60'}`}>
            <div className="p-6 flex items-center gap-6">
              <div className={`p-4 rounded-xl ${
                policy.action === PolicyAction.BLOCK ? 'bg-red-50 text-red-600' :
                policy.action === PolicyAction.REDACT ? 'bg-amber-50 text-amber-600' :
                'bg-emerald-50 text-emerald-600'
              }`}>
                {policy.action === PolicyAction.BLOCK ? <ShieldAlert size={28} /> : <ShieldCheck size={28} />}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h4 className="font-bold text-slate-900 text-lg">{policy.name}</h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    policy.action === PolicyAction.BLOCK ? 'bg-red-100 text-red-700' :
                    policy.action === PolicyAction.REDACT ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {policy.action}
                  </span>
                </div>
                <p className="text-slate-500 text-sm">{policy.description}</p>
                <div className="flex items-center gap-6 mt-3 text-xs text-slate-400 font-medium">
                  <span className="flex items-center gap-1.5 font-bold uppercase tracking-tighter text-[9px]"><div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> Priority: {policy.priority}</span>
                  <span className="flex items-center gap-1.5 font-bold uppercase tracking-tighter text-[9px]"><div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div> Type: {policy.dataType}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button 
                  onClick={() => togglePolicy(policy.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all text-sm ${
                    policy.enabled 
                    ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  <Power size={18} />
                  {policy.enabled ? 'Active' : 'Offline'}
                </button>
                <div className="flex items-center gap-1 border-l border-slate-100 pl-4">
                  <button 
                    onClick={() => handleOpenModal(policy)}
                    className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    onClick={() => deletePolicy(policy.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-900">{editingPolicy ? 'Modify Compliance Rule' : 'Create Governance Rule'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="p-8 space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Policy Name</label>
                <input 
                  type="text" 
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-slate-900 font-medium"
                  placeholder="e.g., PII Redaction Global"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Description</label>
                <textarea 
                  value={formData.description || ''}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all resize-none h-24 text-slate-700"
                  placeholder="Explain the purpose of this rule..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rule Action</label>
                  <select 
                    value={formData.action || PolicyAction.BLOCK}
                    onChange={(e) => setFormData({...formData, action: e.target.value as PolicyAction})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-slate-900 font-medium"
                  >
                    <option value={PolicyAction.BLOCK}>BLOCK</option>
                    <option value={PolicyAction.REDACT}>REDACT</option>
                    <option value={PolicyAction.ALLOW}>ALLOW</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data Entity</label>
                  <input 
                    type="text" 
                    value={formData.dataType || ''}
                    onChange={(e) => setFormData({...formData, dataType: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-slate-900 font-medium"
                    placeholder="e.g., PAN Card"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <div className="flex items-center gap-3">
                  <Power size={20} className="text-emerald-600" />
                  <div>
                    <p className="text-sm font-bold text-emerald-900 leading-none">Policy State</p>
                    <p className="text-[10px] text-emerald-600 mt-1 uppercase font-bold tracking-tight">Active status immediately affects gateway</p>
                  </div>
                </div>
                <button 
                  onClick={() => setFormData({...formData, enabled: !formData.enabled})}
                  className={`w-12 h-6 rounded-full transition-all relative ${formData.enabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${formData.enabled ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 bg-white text-slate-600 font-bold rounded-xl border border-slate-200 hover:bg-slate-100 transition-all text-sm"
              >
                Discard
              </button>
              <button 
                onClick={handleSave}
                className="px-6 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all text-sm flex items-center gap-2"
              >
                {editingPolicy ? 'Update Strategy' : 'Commit Changes'} <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PolicyEditor;

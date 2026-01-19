
import React, { useState, useEffect, useRef } from 'react';
import { Shield, Lock, Mail, ArrowRight, Loader2, Globe, AlertCircle, User, Building2, HelpCircle, Fingerprint, MailCheck, ShieldCheck, X, Zap, Radio, ChevronDown, Eye, EyeOff, ShieldAlert, GripVertical, CheckCircle, Database, ShieldPlus, Server, Activity } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoginProps { onLogin: (session: any) => void; }

const GLOBAL_THREAT_CONTEXT = [
  { id: 1, category: 'Stochastic Risk', msg: 'Non-deterministic exfiltration detected in LLM prompt vectors.', solution: 'Deep-Packet Neural Sanitization' },
  { id: 2, category: 'Adversarial Input', msg: 'OWASP Top-10 Prompt Injection bypassed standard legacy WAF.', solution: 'Contextual Semantic Guardrails' },
  { id: 3, category: 'Data Sovereignty', msg: 'Unauthorized cross-border token transfer violates GDPR/HIPAA.', solution: 'Geofenced Sovereign Proxying' },
  { id: 4, category: 'Shadow AI', msg: 'Unmanaged SDK interaction detected at the transport layer.', solution: 'Transparent L7 Traffic Interception' },
  { id: 5, category: 'Identity Fraud', msg: 'Neural-assisted harvesting targeting enterprise C-Suite.', solution: 'Zero-Trust mTLS Handshake' },
];

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState<'personal' | 'enterprise'>('enterprise');
  const [showPasskeyInfo, setShowPasskeyInfo] = useState(false);
  
  // Transitions
  const [view, setView] = useState<'briefing' | 'auth'>('briefing');
  const [newsIndex, setNewsIndex] = useState(0);
  const [isNewsVisible, setIsNewsVisible] = useState(true);

  // Dragging state for the Intelligence Feed
  const [position, setPosition] = useState({ x: 30, y: 30 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      setNewsIndex((prev) => (prev + 1) % GLOBAL_THREAT_CONTEXT.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (dragRef.current) {
      const rect = dragRef.current.getBoundingClientRect();
      offsetRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      setIsDragging(true);
      dragRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      setPosition({
        x: Math.max(0, Math.min(window.innerWidth - 300, e.clientX - offsetRef.current.x)),
        y: Math.max(0, Math.min(window.innerHeight - 180, e.clientY - offsetRef.current.y))
      });
    }
  };

  const handlePointerUp = () => setIsDragging(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            data: { role: userType === 'enterprise' ? 'CISO' : 'USER', user_type: userType },
            emailRedirectTo: window.location.origin
          }
        });
        if (error) throw error;
        setSuccessMsg('Vault deployment initiated. Verify identity at your email endpoint.');
        setIsSignUp(false);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.session) onLogin(data.session);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const ProtocolBriefing = ({ embedded = false }: { embedded?: boolean }) => (
    <div className={`space-y-12 transition-all duration-1000 ${embedded ? 'max-w-md text-left' : 'max-w-3xl'}`}>
      <div className={`space-y-6 ${embedded ? 'text-left' : 'text-center lg:text-left'}`}>
        <div className={`bg-indigo-600 p-4 rounded-[24px] w-fit shadow-2xl shadow-indigo-600/40 ${embedded ? '' : 'mx-auto lg:mx-0'}`}>
          <Shield size={embedded ? 32 : 42} className="text-white" />
        </div>
        <h2 className={`font-black tracking-tighter text-white leading-[0.82] select-none ${embedded ? 'text-4xl lg:text-6xl' : 'text-5xl lg:text-8xl'}`}>
          Operationalizing <br/><span className="text-indigo-500">AI Trust.</span>
        </h2>
        <div className="space-y-8">
          <p className={`text-slate-400 font-medium leading-relaxed max-w-2xl ${embedded ? 'text-sm lg:text-lg' : 'text-lg lg:text-2xl'}`}>
            VeriShield provides the definitive cryptographic control plane for the generative era, neutralizing non-deterministic risk before it exits your perimeter.
          </p>
          <div className={`grid gap-4 ${embedded ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
             <div className="bg-slate-900/40 p-6 rounded-[32px] border border-slate-800/50 backdrop-blur-md ring-1 ring-white/5">
                <h5 className="text-[10px] font-black uppercase text-indigo-400 tracking-[0.3em] mb-4 flex items-center gap-2">
                  <Activity size={14} /> Stochastic Defense
                </h5>
                <p className="text-[13px] text-slate-500 font-medium leading-relaxed">
                  Mitigating OWASP LLM Top-10 vulnerabilities through L7 Deep Packet Inspection (DPI) of stochastic payloads.
                </p>
             </div>
             <div className="bg-slate-900/40 p-6 rounded-[32px] border border-slate-800/50 backdrop-blur-md ring-1 ring-white/5">
                <h5 className="text-[10px] font-black uppercase text-indigo-400 tracking-[0.3em] mb-4 flex items-center gap-2">
                  <Server size={14} /> Vault Orchestration
                </h5>
                <p className="text-[13px] text-slate-500 font-medium leading-relaxed">
                  Real-time neural redaction ensuring PII, PHI, and source-code vectors are sanitized via immutable hash-chains.
                </p>
             </div>
          </div>
        </div>
      </div>

      {!embedded && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {[
            { icon: <ShieldPlus size={24} />, title: 'In-Line Sanitization', desc: 'Heuristic & Neural classifiers identifying exfiltration vectors with sub-millisecond latency.' },
            { icon: <Lock size={24} />, title: 'mTLS Handshaking', desc: 'Every neural interaction is cryptographically verified via a local root certificate authority.' },
            { icon: <Globe size={24} />, title: 'Regulatory Guardrails', desc: 'Dynamic policy mapping for GDPR, SOC2, and the EU AI Act across all model providers.' },
            { icon: <Zap size={24} />, title: 'Transparent Intercept', desc: 'Seamless orchestration that secures your AI velocity without introducing friction to dev workflows.' }
          ].map((item, idx) => (
            <div key={idx} className="flex gap-6 items-start group">
              <div className="mt-1 text-indigo-500 group-hover:scale-110 transition-transform duration-300 p-3.5 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 shrink-0 shadow-lg shadow-indigo-900/10">{item.icon}</div>
              <div className="space-y-1.5">
                <h4 className="font-black text-slate-100 tracking-tight text-sm uppercase tracking-widest">{item.title}</h4>
                <p className="text-[12px] text-slate-500 leading-relaxed font-medium">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {view === 'briefing' && !embedded && (
        <button 
          onClick={() => setView('auth')}
          className="w-full lg:w-auto px-12 py-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-[28px] uppercase tracking-[0.3em] text-[13px] shadow-2xl shadow-indigo-600/40 transition-all flex items-center justify-center gap-6 group active:scale-95 border border-indigo-400/20"
        >
          Access Identity Gateway <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
        </button>
      )}
    </div>
  );

  return (
    <div className="h-screen w-screen bg-[#020617] flex items-center justify-center relative overflow-hidden font-inter selection:bg-indigo-500/30">
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        * { scrollbar-width: none !important; -ms-overflow-style: none !important; }
        *::-webkit-scrollbar { display: none !important; }
      `}</style>
      
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-600/10 blur-[140px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-600/10 blur-[140px] rounded-full"></div>
        <div className="absolute inset-0 opacity-[0.04] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      </div>

      {/* DRAGGABLE MINI SECURITY WATCH */}
      {isNewsVisible && (
        <div 
          ref={dragRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ 
            left: `${position.x}px`, 
            top: `${position.y}px`,
            position: 'fixed',
            touchAction: 'none'
          }}
          className={`z-[100] w-[300px] bg-slate-900/90 backdrop-blur-3xl border border-slate-800 p-6 rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.9)] ring-1 ring-white/10 select-none transition-shadow ${isDragging ? 'shadow-indigo-500/40 ring-indigo-500/40 ring-2 scale-[1.02]' : ''} cursor-grab active:cursor-grabbing duration-300`}
        >
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-3">
              <GripVertical size={16} className="text-slate-700" />
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-indigo-400">Security Ledger Feed</span>
            </div>
            <button 
              onPointerDown={(e) => e.stopPropagation()} 
              onClick={() => setIsNewsVisible(false)} 
              className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-500 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div key={newsIndex} className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[8px] font-black px-2 py-0.5 bg-red-500/10 text-red-500 rounded-md uppercase border border-red-500/10">
                  {GLOBAL_THREAT_CONTEXT[newsIndex].category}
                </span>
              </div>
              <p className="text-[12px] text-slate-300 font-bold leading-relaxed mb-4">
                {GLOBAL_THREAT_CONTEXT[newsIndex].msg}
              </p>
              <div className="pt-4 border-t border-slate-800/80">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck size={16} className="text-indigo-500" />
                  <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">VeriShield Neutralizes:</span>
                </div>
                <p className="text-[11px] text-slate-400 font-black uppercase tracking-tight pl-6 leading-tight">
                   {GLOBAL_THREAT_CONTEXT[newsIndex].solution}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-1.5 justify-center">
            {GLOBAL_THREAT_CONTEXT.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === newsIndex ? 'w-8 bg-indigo-500' : 'w-1.5 bg-slate-800'}`}></div>
            ))}
          </div>
        </div>
      )}

      {/* TRANSITION CONTAINER */}
      <div className="w-full h-full relative overflow-hidden">
        
        {/* VIEW 1: BRIEFING (Center Screen) */}
        <div className={`absolute inset-0 overflow-y-auto scrollbar-hide transition-all duration-1000 cubic-bezier(0.4, 0, 0.2, 1) ${view === 'briefing' ? 'translate-x-0 opacity-100' : '-translate-x-1/2 opacity-0 pointer-events-none'}`}>
          <div className="min-h-full flex flex-col items-center justify-center p-10 lg:p-20">
            <ProtocolBriefing />
          </div>
        </div>

        {/* VIEW 2: AUTH PORTAL (Dual Column on Desktop) */}
        <div className={`absolute inset-0 overflow-y-auto scrollbar-hide transition-all duration-1000 cubic-bezier(0.4, 0, 0.2, 1) ${view === 'auth' ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
          <div className="min-h-full flex flex-col lg:flex-row items-center justify-center">
            
            {/* Context Sidebar (Left Side) */}
            <div className={`hidden lg:flex flex-col justify-center w-full max-w-2xl p-24 z-10 text-white h-screen border-r border-slate-900 bg-slate-950/40 backdrop-blur-3xl overflow-y-auto scrollbar-hide shrink-0 transition-all duration-1000 delay-300 ${view === 'auth' ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
              <ProtocolBriefing embedded />
              <div className="mt-16 pt-12 border-t border-slate-900/50 flex items-center gap-10 opacity-30">
                <p className="text-[11px] font-black uppercase tracking-[0.4em] flex items-center gap-6">
                  <Radio size={16} className="text-indigo-500 animate-pulse" /> mTLS SECURED <Shield size={16} /> ISO-27001 <Database size={16} /> GDPR COMPLIANT
                </p>
              </div>
            </div>

            {/* Auth Form (Center/Right Side) */}
            <div className={`max-w-md w-full z-10 p-6 lg:p-0 lg:ml-28 flex flex-col items-center my-10 lg:my-0 transition-all duration-1000 delay-500 ${view === 'auth' ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
              <div className="mb-10 lg:hidden text-center">
                <div className="w-20 h-20 bg-indigo-600 rounded-[28px] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-600/40">
                    <Shield size={40} className="text-white" />
                </div>
                <h1 className="text-4xl font-black text-white tracking-tighter uppercase tracking-[0.1em]">VeriShield</h1>
              </div>

              <div className="bg-slate-900/40 backdrop-blur-3xl border border-slate-800 p-8 lg:p-14 rounded-[56px] shadow-2xl ring-1 ring-white/5 w-full">
                <div className="flex p-2 bg-slate-950/90 rounded-[32px] mb-12 border border-slate-800/80">
                  <button 
                    onClick={() => setUserType('enterprise')}
                    className={`flex-1 flex items-center justify-center gap-3 py-4 text-[10px] font-black uppercase tracking-widest rounded-[24px] transition-all duration-300 ${userType === 'enterprise' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    <Building2 size={18} /> Enterprise
                  </button>
                  <button 
                    onClick={() => setUserType('personal')}
                    className={`flex-1 flex items-center justify-center gap-3 py-4 text-[10px] font-black uppercase tracking-widest rounded-[24px] transition-all duration-300 ${userType === 'personal' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30' : 'text-slate-500 hover:text-slate-300'}`}
                  >
                    <User size={18} /> Personal
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-[24px] flex items-center gap-5 text-red-400 text-[11px] font-black animate-in fade-in ring-1 ring-red-500/20">
                      <AlertCircle size={22} className="shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div className="bg-indigo-500/10 border border-indigo-500/20 p-6 rounded-[24px] flex items-center gap-5 text-indigo-400 text-[11px] font-black animate-in fade-in ring-1 ring-indigo-500/20">
                      <MailCheck size={22} className="shrink-0" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <div className="space-y-7">
                    <div className="group">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.25em] mb-4 block ml-1">Identity Endpoint</label>
                      <div className="relative">
                        <Mail className="absolute left-7 top-[1.35rem] text-slate-600 group-focus-within:text-indigo-500 transition-colors" size={20} />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@organization.com"
                          className="w-full bg-slate-950/60 border-2 border-slate-800/80 rounded-[28px] pl-16 pr-7 py-6 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none placeholder:text-slate-700 font-bold text-base"
                        />
                      </div>
                    </div>

                    <div className="group">
                      <div className="flex justify-between items-center mb-4 px-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.25em] block">Security Passkey</label>
                        <button 
                          type="button"
                          onClick={() => setShowPasskeyInfo(!showPasskeyInfo)}
                          className="text-slate-500 hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-colors"
                        >
                          Briefing <HelpCircle size={14} />
                        </button>
                      </div>
                      
                      {showPasskeyInfo && (
                        <div className="mb-6 p-6 bg-indigo-500/10 border border-indigo-500/20 rounded-[28px] animate-in fade-in ring-1 ring-indigo-500/10">
                          <p className="text-[11px] text-indigo-300 font-bold leading-relaxed uppercase tracking-tight flex gap-4">
                            <Fingerprint size={28} className="shrink-0 text-indigo-500" />
                            Localized cryptographic handshake required. VeriShield ensures zero-trust credential propagation.
                          </p>
                        </div>
                      )}

                      <div className="relative">
                        <Lock className="absolute left-7 top-[1.35rem] text-slate-600 group-focus-within:text-indigo-500 transition-colors" size={20} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter Vault Passkey"
                          className="w-full bg-slate-950/60 border-2 border-slate-800/80 rounded-[28px] pl-16 pr-14 py-6 text-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none placeholder:text-slate-700 font-bold text-base"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-7 top-[1.35rem] text-slate-600 hover:text-indigo-400 transition-colors">
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    disabled={loading}
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-7 rounded-[28px] flex items-center justify-center gap-5 transition-all shadow-2xl shadow-indigo-900/60 disabled:opacity-50 active:scale-[0.98] uppercase tracking-[0.25em] text-[12px] border border-indigo-400/20"
                  >
                    {loading ? <Loader2 className="animate-spin" size={22} /> : (
                      <>{isSignUp ? `Initialize Security Vault` : 'Authenticate Session'} <ArrowRight size={22} /></>
                    )}
                  </button>
                </form>

                <div className="flex flex-col gap-6 mt-12">
                  <button 
                    onClick={() => { setIsSignUp(!isSignUp); setError(null); setSuccessMsg(null); }}
                    className="w-full text-slate-500 hover:text-indigo-400 text-[10px] font-black uppercase tracking-[0.25em] transition-colors flex items-center justify-center gap-4"
                  >
                    {isSignUp ? 'Return to Authentication Portal' : 'Initialize New Identity Credentials'}
                  </button>
                  <button 
                    onClick={() => setView('briefing')}
                    className="w-full text-slate-700 hover:text-slate-400 text-[10px] font-black uppercase tracking-[0.25em] transition-colors flex items-center justify-center gap-4"
                  >
                    <ArrowRight size={16} className="rotate-180" /> Operational Protocol Briefing
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

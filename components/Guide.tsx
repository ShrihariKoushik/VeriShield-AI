
import React from 'react';
import { Shield, Zap, Lock, BookOpen, ArrowRight, CheckCircle2, BarChart3, Target, Server, Database, Eye, HelpCircle, AlertCircle, Fingerprint, Construction, ShieldAlert, Cpu, Monitor } from 'lucide-react';

const FAQItem = ({ q, a }: { q: string, a: string }) => (
  <div className="space-y-3">
    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight flex gap-3">
       <HelpCircle size={16} className="text-indigo-500 shrink-0" /> {q}
    </h4>
    <p className="text-xs text-slate-500 leading-relaxed font-medium pl-7">
      {a}
    </p>
  </div>
);

const Guide: React.FC = () => {
  return (
    <div className="p-4 lg:p-8 space-y-20 max-w-5xl mx-auto pb-32">
      <header className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 text-[10px] font-black uppercase tracking-[0.2em] shadow-sm">
          The VeriShield Security Manifesto
        </div>
        <h2 className="text-4xl lg:text-5xl font-black text-slate-900 tracking-tighter">The Trusted AI Layer</h2>
        <p className="text-slate-500 text-xl max-w-2xl mx-auto font-medium leading-relaxed">
          A bank-survivable architecture for the generative era.
        </p>
      </header>

      {/* NEW: Core Philosophy - Assume Breach */}
      <section className="bg-slate-950 rounded-[50px] p-10 lg:p-16 relative overflow-hidden ring-1 ring-white/10">
        <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
          <div className="p-8 bg-red-500/10 rounded-[40px] border border-red-500/20 shrink-0 shadow-2xl shadow-red-500/10">
            <ShieldAlert size={64} className="text-red-500" />
          </div>
          <div className="space-y-6">
            <h3 className="text-2xl font-black text-white uppercase tracking-tight">Security Philosophy: Assume Breach</h3>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              VeriShield is architected on the premise that <strong className="text-white">any single component can be compromised</strong>. 
              Our Data Plane is logically and cryptographically separated from the Control Plane. Even if an attacker compromises the Inspector LLM or the Gateway Management Dashboard, they gain <strong className="text-white">zero access</strong> to raw prompt historicals or encryption keys.
            </p>
            <div className="flex gap-4">
              <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-[9px] font-black text-slate-400 uppercase tracking-widest">No Single Point of Failure</div>
              <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-[9px] font-black text-slate-400 uppercase tracking-widest">Multi-Plane Isolation</div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 blur-[100px] rounded-full"></div>
      </section>

      {/* Traffic Flow Architecture */}
      <section className="space-y-12">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="p-3 bg-slate-900 rounded-2xl text-white">
            <Server size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Data Plane vs Control Plane</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Architectural Separation for Banking Compliance</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="p-8 bg-white rounded-[40px] border border-slate-100 space-y-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Database size={24} /></div>
                <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">SOVEREIGN ZONE</span>
              </div>
              <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Data Plane (Sovereign)</h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Hosted inside the customer’s perimeter (VPC). Handles raw prompts, encryption, and local policy enforcement. <strong className="text-slate-900">Raw data never leaves this zone.</strong>
              </p>
              <ul className="text-[10px] space-y-2 font-black text-slate-400 uppercase tracking-widest">
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-indigo-500" /> Ephemeral RAM Scratchspace</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-indigo-500" /> BYOK Encryption Module</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-indigo-500" /> Policy Enforcement Engine</li>
              </ul>
           </div>

           <div className="p-8 bg-white rounded-[40px] border border-slate-100 space-y-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-slate-50 text-slate-600 rounded-2xl"><Monitor size={24} /></div>
                <span className="text-[10px] font-black text-slate-600 bg-slate-50 px-3 py-1 rounded-lg">MANAGEMENT ZONE</span>
              </div>
              <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Control Plane (Management)</h4>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                Cloud-based dashboard for global policy management and telemetry visualization. <strong className="text-slate-900">Only sees metadata and anonymized hashes.</strong>
              </p>
              <ul className="text-[10px] space-y-2 font-black text-slate-400 uppercase tracking-widest">
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-slate-400" /> Policy Configuration</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-slate-400" /> Anonymized Telemetry</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-slate-400" /> User Access Management</li>
              </ul>
           </div>
        </div>
      </section>

      {/* Latency SLA & Performance */}
      <section className="space-y-12">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="p-3 bg-indigo-600 rounded-2xl text-white">
            <Cpu size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Latency SLA & Concurrency</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Performance Metrics under load</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100 text-center">
            <div className="text-4xl font-black text-slate-900 tracking-tight mb-2">~450ms</div>
            <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">P50 (Average)</div>
          </div>
          <div className="bg-slate-50 p-8 rounded-[32px] border border-slate-100 text-center">
            <div className="text-4xl font-black text-indigo-600 tracking-tight mb-2">~1.2s</div>
            <div className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">P95 (Strict Load)</div>
          </div>
          <div className="bg-slate-950 p-8 rounded-[32px] border border-slate-800 text-center text-white">
            <div className="text-4xl font-black text-white tracking-tight mb-2">~2.5s</div>
            <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">P99 (Worst Case)</div>
          </div>
        </div>
        <p className="text-xs text-slate-400 font-medium text-center italic">
          Scale is handled via horizontal auto-scaling of Gateway Nodes. Concurrency is limited only by your Sovereign Inspector's token throughput.
        </p>
      </section>

      {/* FAQ Deep Dive */}
      <section className="bg-white rounded-[40px] p-10 lg:p-16 space-y-12 border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4 border-b border-slate-200 pb-8">
          <div className="p-3 bg-slate-950 rounded-2xl text-white">
            <Fingerprint size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">The CISO Review Board</h3>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Hard-Engineering Answers</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          <FAQItem 
            q="Where exactly is the raw data RAM located?" 
            a="Memory resides strictly within the Sovereign Gateway Container's volatile scratchpad. This is protected by Linux Kernel Namespaces (LXC) and is zero-filled via an atomic operation immediately after the 100-800ms inspection window concludes."
          />
          <FAQItem 
            q="Can the Inspector LLM make an authority decision?" 
            a="No. The Inspector LLM is non-authoritative. It provides a classification probability. The deterministic Policy Engine (Hardcoded Logic) holds the final authority to ALLOW or BLOCK. A model cannot 'convince' the gateway to ignore a policy."
          />
          <FAQItem 
            q="What exactly is encrypted with the BYOK key?" 
            a="1. The Audit Ledger Entries (PII-anonymized metadata). 2. Persistent Configuration. 3. Ephemeral Cache. Our internal engineering teams have zero visibility into any encrypted payloads."
          />
          <FAQItem 
            q="What happens during a complete Control Plane breach?" 
            a="Because of our Plane Separation, a breach of the Control Plane (Dashboard) allows an attacker to change policies, but they cannot access historical prompts because those prompts were never stored in the first place."
          />
          <FAQItem 
            q="How do you handle 'Model Collapse' in the Inspector?" 
            a="We use multi-model consensus for high-severity alerts. If the primary inspector is inconclusive, a secondary, smaller heuristic model validates the result before the Policy Engine fires."
          />
          <FAQItem 
            q="How do you prove logs were not altered?" 
            a="Every audit log is cryptographically chained (Hash-Linking). Each entry contains the hash of the previous entry, signed by your BYOK Hardware Security Module (HSM). An altered log breaks the chain instantly."
          />
        </div>
      </section>

      <div className="text-center pb-12">
        <div className="p-8 bg-slate-50 rounded-[40px] border border-slate-200 inline-block max-w-2xl">
           <Shield className="mx-auto mb-6 text-indigo-600" size={48} />
           <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">VeriShield Trusted Runtime</h4>
           <p className="text-xs text-slate-500 leading-relaxed font-bold uppercase tracking-tighter">
             Architected for zero-retention, mTLS verified, and HSM-signed neural traffic.
           </p>
        </div>
      </div>
    </div>
  );
};

export default Guide;

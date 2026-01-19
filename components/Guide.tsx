
import React from 'react';
import { Shield, Zap, Lock, BookOpen, ArrowRight, CheckCircle2, BarChart3, Target } from 'lucide-react';

const Guide: React.FC = () => {
  return (
    <div className="p-4 lg:p-8 space-y-12 max-w-5xl mx-auto pb-20">
      <header className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-xs font-bold uppercase tracking-widest">
          The VeriShield Guide
        </div>
        <h2 className="text-4xl font-bold text-slate-900">What is an AI Gateway?</h2>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
          Think of VeriShield as a 24/7 security guard for all your AI conversations. 
          In simple terms, it's a filter that catches mistakes before they leave your office.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <div className="bg-blue-50 p-4 rounded-2xl text-blue-600 w-fit">
            <Zap size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">1. It Intercepts</h3>
          <p className="text-slate-500 leading-relaxed text-sm">
            When you type a message to ChatGPT or Claude, VeriShield catches it first. It sits right in the middle, like a mailman checking an envelope.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-600 w-fit">
            <Shield size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">2. It Inspects</h3>
          <p className="text-slate-500 leading-relaxed text-sm">
            Our AI reads your message instantly. It looks for secrets like credit cards, names, or bank details that shouldn't be shared with the public internet.
          </p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <div className="bg-purple-50 p-4 rounded-2xl text-purple-600 w-fit">
            <Lock size={32} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">3. It Protects</h3>
          <p className="text-slate-500 leading-relaxed text-sm">
            If it finds something sensitive, it either blocks the message or replaces the secret with a generic label like <strong>[REDACTED]</strong>.
          </p>
        </div>
      </div>

      {/* Compliance Score Section */}
      <section className="bg-white border border-slate-200 rounded-[40px] p-8 lg:p-12 shadow-xl shadow-slate-200/50">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          <div className="flex-1 space-y-6">
            <div className="flex items-center gap-3 text-emerald-600 font-bold uppercase tracking-widest text-sm">
              <Target size={24} /> Understanding Your Score
            </div>
            <h3 className="text-3xl font-bold text-slate-900">What is the "Compliance Score"?</h3>
            <p className="text-slate-500 text-lg leading-relaxed">
              Your Compliance Score is a grade for how safe your company is. It’s like a "Safety Rating" for your AI usage. 
              The higher the score, the more your team is following the security rules.
            </p>
            
            <div className="space-y-4">
              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 size={18} className="text-blue-500" /> How do we calculate it?
              </h4>
              <ul className="space-y-3">
                <li className="flex gap-3 text-sm text-slate-600">
                  <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</div>
                  <span><strong>Detection Power:</strong> We look at how many "risky" messages were caught by VeriShield versus how many were allowed to pass.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-600">
                  <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</div>
                  <span><strong>Policy Coverage:</strong> The more security rules (Policies) you turn ON, the higher your score potential goes.</span>
                </li>
                <li className="flex gap-3 text-sm text-slate-600">
                  <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</div>
                  <span><strong>Zero Bypass:</strong> If the system works exactly as planned and stops a "Critical" leak (like a company secret), your score stays strong because the shield worked!</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="w-full lg:w-72 shrink-0">
            <div className="bg-slate-950 rounded-[32px] p-8 text-center border border-slate-800 shadow-2xl">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Current Rating</p>
              <div className="text-6xl font-black text-emerald-500 mb-4 tracking-tighter">94%</div>
              <div className="px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20 text-[10px] font-bold uppercase tracking-widest">
                Grade: Exceptional
              </div>
              <p className="text-[10px] text-slate-500 mt-6 leading-relaxed">
                Score updated 2 minutes ago based on last 500 AI interceptions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="bg-slate-900 rounded-[40px] p-8 lg:p-12 text-white relative overflow-hidden">
        <div className="relative z-10 space-y-8">
          <div className="max-w-xl space-y-4">
            <h3 className="text-3xl font-bold">Why do companies use this?</h3>
            <p className="text-slate-400 text-lg leading-relaxed">
              Companies have big rules about keeping customer data safe. If an employee accidentally pastes a customer list into an AI, that's a huge problem. VeriShield makes sure that never happens.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Stop data from leaking to external AI.",
              "Prove to law-makers that you are being safe.",
              "See exactly who is using what AI model.",
              "Feel safe giving AI tools to all employees."
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3 bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                <CheckCircle2 className="text-emerald-500 shrink-0" size={20} />
                <span className="text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/10 blur-[100px] rounded-full -mr-48 -mt-48"></div>
      </div>
    </div>
  );
};

export default Guide;

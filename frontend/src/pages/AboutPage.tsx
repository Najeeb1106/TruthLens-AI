import { motion } from 'framer-motion';
import { Shield, Brain, Database, CheckCircle, Globe, MessageCircle, Mail, Cpu, Zap, ArrowRight, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTheme } from '../hooks/useTheme';

const GithubIcon = (props: any) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = (props: any) => (
  <svg
    {...props}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function AboutPage() {
  const developer = {
    name: "Najeeb Ullah Tahir",
    role: "Full Stack Developer & AI/ML Expert",
    bio: "Specializing in building transparent, explainable AI systems and high-performance web applications. Architect of TruthLens AI, focusing on neural forensics and multilingual misinformation detection.",
    linkedin: "https://www.linkedin.com/in/najeeb-ullah-tahir-071523352?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    whatsapp: "+923390460008",
    github: "https://github.com/Najeeb1106/TruthLens-AI",
    email: "najeeb1106@gmail.com" // Standard placeholder or if provided
  };

  const darkMode = useTheme();

  return (
    <div className="bg-primary text-primary min-h-screen font-sans selection:bg-blue-500/30 transition-colors duration-500 pt-20">

      <main className="container mx-auto px-8 py-20 max-w-6xl">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-32 text-center"
        >
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic mb-8 leading-[0.9]">
            The <span className="text-blue-600">Visionary</span> Behind the Lens
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-3xl mx-auto leading-relaxed">
            TruthLens AI isn't just a tool; it's a commitment to information integrity in a world of digital shadows.
          </p>
        </motion.div>

        {/* Developer Profile Card */}
        <section className="grid lg:grid-cols-2 gap-16 items-center mb-40">
           <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             whileInView={{ opacity: 1, scale: 1 }}
             className="relative group"
           >
              <div className="absolute -inset-4 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-[3rem] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative aspect-[4/5] rounded-[3rem] bg-gradient-to-tr from-blue-600 to-purple-600 border border-white/10 p-1 overflow-hidden">
                 <div className="w-full h-full rounded-[2.8rem] bg-[#0a0a0c] flex items-center justify-center relative overflow-hidden">
                    <img 
                      src="/najeeb.jpg.jpeg" 
                      alt={developer.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.parentElement!.querySelector('.profile-fallback') as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                    <div className="profile-fallback hidden absolute inset-0 flex-col items-center justify-center bg-slate-900/50 backdrop-blur-md">
                       <User className="w-32 h-32 text-slate-700 opacity-20 mb-4" />
                       <span className="text-4xl grayscale group-hover:grayscale-0 transition-all duration-500 transform group-hover:scale-110">👨‍💻</span>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full p-8 bg-gradient-to-t from-black/80 to-transparent">
                       <h2 className="text-3xl font-black uppercase italic">{developer.name}</h2>
                       <p className="text-blue-500 font-black text-xs uppercase tracking-[0.2em]">{developer.role}</p>
                    </div>
                 </div>
              </div>
           </motion.div>

           <motion.div 
             initial={{ opacity: 0, x: 20 }}
             whileInView={{ opacity: 1, x: 0 }}
             className="flex flex-col gap-8"
           >
              <div>
                 <h3 className="text-xs font-black uppercase tracking-[0.4em] text-blue-500 mb-4">Mission Statement</h3>
                 <p className="text-xl text-slate-300 leading-relaxed font-medium">
                   "{developer.bio}"
                 </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                    <Brain className="w-6 h-6 text-blue-500 mb-4" />
                    <h4 className="font-black uppercase text-sm mb-2">AI Strategy</h4>
                    <p className="text-xs text-slate-500">Expertise in XLM-RoBERTa, SHAP, and neural interpretability.</p>
                 </div>
                 <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                    <Globe className="w-6 h-6 text-purple-500 mb-4" />
                    <h4 className="font-black uppercase text-sm mb-2">Full Stack</h4>
                    <p className="text-xs text-slate-500">React, FastAPI, and robust distributed architectures.</p>
                 </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-4">
                  <a href={developer.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-6 py-3 rounded-xl bg-[#0077b5]/10 border border-[#0077b5]/20 text-[#0077b5] hover:bg-[#0077b5]/20 transition-all font-bold text-xs uppercase tracking-widest">
                    <LinkedinIcon className="w-4 h-4" /> LinkedIn
                  </a>
                 <a href={`https://wa.me/${developer.whatsapp.replace('+', '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-6 py-3 rounded-xl bg-[#25d366]/10 border border-[#25d366]/20 text-[#25d366] hover:bg-[#25d366]/20 transition-all font-bold text-xs uppercase tracking-widest">
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                 </a>
                  <a href={developer.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all font-bold text-xs uppercase tracking-widest">
                    <GithubIcon className="w-4 h-4" /> Repository
                  </a>
              </div>
           </motion.div>
        </section>

        {/* Technical Stack Details */}
        <section className="mb-40">
           <div className="flex flex-col items-center text-center mb-16">
              <h2 className="text-4xl font-black tracking-tighter uppercase italic mb-4">Neural <span className="text-blue-600">Forensics</span> Lab</h2>
              <p className="text-slate-500 max-w-xl">Deep dive into the architecture powering our multilingual detection engine.</p>
           </div>
           <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: Brain, title: 'Deep Learning', desc: 'Custom fine-tuned XLM-RoBERTa models optimized for cross-lingual performance.' },
                { icon: Database, title: 'Big Data', desc: 'Trained on millions of news records including English LIAR and Urdu FakUR datasets.' },
                { icon: CheckCircle, title: 'Explainability', desc: 'SHAP-based logic decomposition ensuring every prediction is verifiable.' },
              ].map((item, i) => (
                <div key={i} className="glass-card p-10 rounded-[3rem] border-white/5 group hover:border-blue-500/30 transition-all">
                   <item.icon className="w-12 h-12 text-blue-500 mb-8 group-hover:scale-110 transition-transform" />
                   <h3 className="text-xl font-black uppercase mb-4 italic">{item.title}</h3>
                   <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
           </div>
        </section>
      </main>

      {/* Reusable Beautiful Footer */}
      <footer className="py-32 bg-black border-t border-white/5 relative overflow-hidden">
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></div>
         <div className="container mx-auto px-8 max-w-6xl">
            <div className="grid md:grid-cols-4 gap-16 mb-20">
               <div className="md:col-span-2">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-blue-600 rounded-xl">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <span className="font-black text-2xl tracking-tighter uppercase italic">TruthLens AI</span>
                  </div>
                  <p className="text-slate-500 max-w-sm leading-relaxed mb-8">
                    Empowering global citizens with neural forensic tools to navigate the complex landscape of digital information.
                  </p>
                  <div className="flex gap-4">
                     <a href={developer.github} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all"><GithubIcon className="w-5 h-5" /></a>
                     <a href={developer.linkedin} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all"><LinkedinIcon className="w-5 h-5" /></a>
                     <a href={`https://wa.me/${developer.whatsapp.replace('+', '')}`} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all"><MessageCircle className="w-5 h-5" /></a>
                  </div>
               </div>
               
               <div>
                  <h4 className="font-black uppercase text-xs tracking-widest text-white mb-8">Navigation</h4>
                  <ul className="flex flex-col gap-4 text-sm text-slate-500">
                     <li><Link to="/" className="hover:text-blue-500 transition-colors">Home</Link></li>
                     <li><Link to="/features" className="hover:text-blue-500 transition-colors">Features</Link></li>
                     <li><Link to="/how-it-works" className="hover:text-blue-500 transition-colors">How it Works</Link></li>
                     <li><Link to="/about" className="hover:text-blue-500 transition-colors">About Team</Link></li>
                  </ul>
               </div>

               <div>
                  <h4 className="font-black uppercase text-xs tracking-widest text-white mb-8">System Stats</h4>
                  <ul className="flex flex-col gap-4 text-sm text-slate-500">
                     <li className="flex justify-between"><span>Core Version</span> <span className="text-white font-bold">1.0.4-LTS</span></li>
                     <li className="flex justify-between"><span>Language Nodes</span> <span className="text-white font-bold">100+</span></li>
                     <li className="flex justify-between"><span>Model Precision</span> <span className="text-white font-bold">94.2%</span></li>
                  </ul>
               </div>
            </div>
            
            <div className="pt-12 border-t border-white/5 flex flex-col md:row justify-between items-center gap-6">
               <p className="text-xs font-bold text-slate-600 uppercase tracking-widest italic">
                 Designed & Engineered by <span className="text-blue-600">{developer.name}</span>
               </p>
               <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest">
                 © 2026 TruthLens Neural Systems. All rights reserved.
               </p>
            </div>
         </div>
      </footer>
    </div>
  );
}

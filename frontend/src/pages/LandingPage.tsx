import { motion } from 'framer-motion';
import { Shield, Globe, Cpu, Zap, ArrowRight, CheckCircle, Search, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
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

const FeatureCard = ({ icon: Icon, title, desc, delay }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="p-8 rounded-[2.5rem] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
  >
    <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-6 text-blue-500 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="text-xl font-bold mb-3 tracking-tight">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
  </motion.div>
);

export default function LandingPage() {
  const darkMode = useTheme();

  return (
    <div className={`transition-colors duration-500 overflow-hidden min-h-screen font-sans ${darkMode ? 'bg-[#060608] text-white' : 'bg-slate-50 text-slate-900'}`}>
      <section className="relative min-h-screen flex items-center justify-center pt-32">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[20%] left-[10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full animate-pulse"></div>
          <div className="absolute bottom-[20%] right-[10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full"></div>
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        </div>

        <div className="container mx-auto px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Next-Gen Neural Guard Live</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-[0.9] mb-8"
          >
            Unmasking the <span className="text-blue-600">Digital</span> <br />Shadow of Deception
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 font-medium"
          >
            TruthLens AI uses state-of-the-art XLM-RoBERTa neural networks and SHAP explainability to detect fake news across English and Urdu in real-time.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col md:flex-row items-center justify-center gap-6"
          >
            <Link to="/app" className="group relative px-10 py-5 bg-blue-600 rounded-2xl font-black tracking-tighter overflow-hidden">
               <span className="relative z-10 flex items-center gap-3">
                 LAUNCH FORENSIC ENGINE <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
               </span>
               <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
            <Link to="/how-it-works" className={`px-10 py-5 rounded-2xl border ${darkMode ? 'border-white/10 text-white hover:bg-white/5' : 'border-slate-200 text-slate-900 hover:bg-slate-100'} font-black tracking-tighter transition-all`}>
              VIEW TECHNICAL SPECS
            </Link>
          </motion.div>
        </div>

        {/* Floating Abstract UI */}
        <motion.div 
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="hidden xl:block absolute top-1/4 right-[5%] w-64 h-80 glass-card rounded-[3rem] p-8 border-white/5 rotate-6"
        >
          <div className="flex flex-col gap-6">
             <div className="flex justify-between items-center">
                <Search className="w-5 h-5 text-blue-500" />
                <div className="w-10 h-2 bg-white/10 rounded-full"></div>
             </div>
             <div className="space-y-2">
                <div className="w-full h-1 bg-white/20 rounded-full"></div>
                <div className="w-4/5 h-1 bg-white/20 rounded-full"></div>
                <div className="w-3/4 h-1 bg-white/20 rounded-full"></div>
             </div>
             <div className="mt-auto flex justify-center">
                <div className="w-16 h-16 rounded-full border-4 border-emerald-500/30 flex items-center justify-center">
                   <CheckCircle className="w-6 h-6 text-emerald-500" />
                </div>
             </div>
          </div>
        </motion.div>
      </section>

      {/* Stats/Social Proof */}
      <section className="py-20 border-y border-white/5 bg-white/[0.02]">
        <div className="container mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
          {[
            { label: 'Accuracy', val: '94.2%' },
            { label: 'Languages', val: 'Multilingual' },
            { label: 'Latency', val: '<200ms' },
            { label: 'Integrity', val: 'Immutable' },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col gap-2">
              <span className="text-4xl font-black tracking-tighter">{stat.val}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features Preview */}
      <section className="py-32 container mx-auto px-8">
        <div className="flex flex-col items-center text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic mb-6">Forensic <span className="text-blue-600">Capabilities</span></h2>
          <p className="text-slate-400 max-w-xl">Our system doesn't just predict; it explains. Powered by advanced linguistic forensics.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={Globe} 
            title="Multilingual Neural Guard" 
            desc="Trained on massive English (LIAR) and Urdu (FakUR) datasets using transfer learning for high-precision detection."
            delay={0.1}
          />
          <FeatureCard 
            icon={Cpu} 
            title="Explainable AI (XAI)" 
            desc="Leveraging SHAP to highlight exactly which words and phrases influenced the model's decision."
            delay={0.2}
          />
          <FeatureCard 
            icon={Zap} 
            title="Instant Verification" 
            desc="Optimized inference pipeline provides results in milliseconds, even for large news articles."
            delay={0.3}
          />
        </div>
        
        <div className="mt-20 text-center">
           <Link to="/features" className="text-xs font-black uppercase tracking-widest text-blue-500 hover:underline">Explore All Features</Link>
        </div>
      </section>

      {/* Beautiful Footer */}
      <footer className="py-32 bg-black border-t border-white/5 relative overflow-hidden">
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></div>
         <div className="container mx-auto px-8 max-w-6xl">
            <div className="grid md:grid-cols-4 gap-16 mb-20">
               <div className="md:col-span-2">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-blue-600 rounded-xl">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <span className="font-black text-2xl tracking-tighter uppercase italic text-white">TruthLens AI</span>
                  </div>
                  <p className="text-slate-500 max-w-sm leading-relaxed mb-8">
                    Empowering global citizens with neural forensic tools to navigate the complex landscape of digital information.
                  </p>
                  <div className="flex gap-4">
                     <a href="https://github.com/Najeeb1106/TruthLens-AI" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-white"><GithubIcon className="w-5 h-5" /></a>
                     <a href="https://www.linkedin.com/in/najeeb-ullah-tahir-071523352?utm_source=share_via&utm_content=profile&utm_medium=member_android" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-white"><LinkedinIcon className="w-5 h-5" /></a>
                     <a href="https://wa.me/923390460008" target="_blank" rel="noreferrer" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-white"><MessageCircle className="w-5 h-5" /></a>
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
            
            <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
               <p className="text-xs font-bold text-slate-600 uppercase tracking-widest italic">
                 Designed & Engineered by <span className="text-blue-600">Najeeb Ullah Tahir</span>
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

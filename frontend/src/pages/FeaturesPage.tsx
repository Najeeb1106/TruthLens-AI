import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Zap, Globe, Cpu, Activity, Lock, Fingerprint } from 'lucide-react';


const FeatureItem = ({ icon: Icon, title, desc, delay }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-card p-10 rounded-[3rem] border-white/5 group hover:bg-blue-600/5 transition-all"
  >
    <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-8 text-blue-500 group-hover:scale-110 transition-transform">
      <Icon className="w-7 h-7" />
    </div>
    <h3 className="text-2xl font-black mb-4 uppercase italic tracking-tighter">{title}</h3>
    <p className="text-slate-400 leading-relaxed font-medium">{desc}</p>
  </motion.div>
);

export default function FeaturesPage() {

  return (
    <div className="bg-primary text-primary min-h-screen font-sans transition-colors duration-500 pt-20">

      <main className="container mx-auto px-8 py-20 max-w-7xl">
        <div className="text-center mb-32">
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600/10 border border-blue-500/20 mb-8"
           >
             <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Advanced Forensic Suite</span>
           </motion.div>
           <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-[0.9] mb-8">
             Engineered for <span className="text-blue-600">Certainty</span>
           </h1>
           <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto font-medium">
             Our feature-rich ecosystem provides the tools necessary to dismantle misinformation at its core.
           </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-40">
           <FeatureItem 
             icon={Globe} 
             title="Multilingual Core" 
             desc="Seamlessly analyze text in English and Urdu with native-level precision using our cross-lingual transformer nodes."
             delay={0.1}
           />
           <FeatureItem 
             icon={Cpu} 
             title="Explainable AI" 
             desc="Don't just get a result. See the specific linguistic markers and semantic weights that influenced the decision."
             delay={0.2}
           />
           <FeatureItem 
             icon={Zap} 
             title="Neural Speed" 
             desc="Real-time inference pipeline delivers forensic conclusions in less than 200ms, even for long-form articles."
             delay={0.3}
           />
           <FeatureItem 
             icon={Activity} 
             title="Trend Analytics" 
             desc="Monitor the flow of information across global networks and detect coordinated misinformation campaigns early."
             delay={0.4}
           />
           <FeatureItem 
             icon={Fingerprint} 
             title="Forensic Heatmaps" 
             desc="Visual representation of word-level contributions, allowing human analysts to verify AI conclusions instantly."
             delay={0.5}
           />
           <FeatureItem 
             icon={Lock} 
             title="Private Nodes" 
             desc="Your analysis remains yours. We use ephemeral processing to ensure data privacy throughout the scan lifecycle."
             delay={0.6}
           />
        </div>
      </main>

      {/* Footer snippet - would ideally be a component */}
      <footer className="py-20 border-t border-white/5 bg-black text-center">
         <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 mb-4">Integrity in every pixel.</p>
         <Link to="/" className="text-blue-500 font-black text-xs uppercase tracking-widest hover:underline">Back to Core</Link>
      </footer>
    </div>
  );
}

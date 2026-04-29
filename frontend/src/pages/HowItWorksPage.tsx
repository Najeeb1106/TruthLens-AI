import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, Cpu, BarChart3, ArrowRight, Globe } from 'lucide-react';


const Step = ({ num, title, desc, icon: Icon }: any) => (
  <div className="flex gap-8 relative group">
    <div className="flex flex-col items-center">
       <div className="w-16 h-16 rounded-3xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
          <Icon className="w-8 h-8" />
       </div>
       <div className="flex-1 w-px bg-white/5 my-4"></div>
    </div>
    <div className="flex-1 pb-20">
       <div className="text-blue-500 font-black text-xs uppercase tracking-widest mb-2">Phase {num}</div>
       <h3 className="text-3xl font-black uppercase italic tracking-tighter mb-4">{title}</h3>
       <p className="text-slate-400 leading-relaxed font-medium max-w-xl">{desc}</p>
    </div>
  </div>
);

export default function HowItWorksPage() {

  return (
    <div className="bg-primary text-primary min-h-screen font-sans transition-colors duration-500 pt-20">

      <main className="container mx-auto px-8 py-20 max-w-5xl">
        <div className="mb-32">
           <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-[0.9] mb-8 text-center">
             Forensic <span className="text-blue-600">Pipeline</span>
           </h1>
           <p className="text-slate-400 text-lg md:text-xl text-center max-w-2xl mx-auto font-medium">
             Understanding the neural logic behind our detection engine. From raw text to explainable truth.
           </p>
        </div>

        <div className="relative">
           <Step 
             num="01" 
             title="Neural Ingestion" 
             icon={Search}
             desc="Raw text is ingested and tokenized across our multilingual embedding layer. We support diverse scripts including Latin and Arabic, ensuring cultural nuances are preserved."
           />
           <Step 
             num="02" 
             title="Cross-Lingual Analysis" 
             icon={Globe}
             desc="Our XLM-RoBERTa nodes analyze the semantic structure, comparing it against a vast database of verified and misleading patterns across 100+ languages."
           />
           <Step 
             num="03" 
             title="SHAP Deconvolution" 
             icon={Cpu}
             desc="Instead of a simple yes/no, the system runs a game-theory based SHAP analysis to determine the exact mathematical weight of every word in the context of the article."
           />
           <Step 
             num="04" 
             title="Forensic Synthesis" 
             icon={BarChart3}
             desc="The results are aggregated into a high-fidelity dashboard, presenting a final confidence score along with a visual heatmap of linguistic contributions."
           />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mt-20 p-12 rounded-[3rem] bg-gradient-to-br from-blue-600 to-purple-700 text-center"
        >
           <h2 className="text-4xl font-black tracking-tighter uppercase italic mb-6">Ready to Verify?</h2>
           <p className="text-white/80 mb-10 font-medium">Experience the future of information integrity today.</p>
           <Link to="/app" className="inline-flex items-center gap-3 px-10 py-5 bg-white text-blue-600 rounded-2xl font-black tracking-tighter hover:scale-105 transition-all shadow-2xl">
              START INVESTIGATION <ArrowRight className="w-5 h-5" />
           </Link>
        </motion.div>
      </main>

      <footer className="py-20 border-t border-white/5 bg-black text-center">
         <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-700 mb-4">Neural Forensic Protocol Active.</p>
         <Link to="/" className="text-blue-500 font-black text-xs uppercase tracking-widest hover:underline">Return to Hub</Link>
      </footer>
    </div>
  );
}

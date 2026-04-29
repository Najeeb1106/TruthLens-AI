import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, LogIn, User, Globe } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

export default function SignupPage() {
  const navigate = useNavigate();
  const darkMode = useTheme();

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/app');
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 flex items-center justify-center p-6 relative overflow-hidden pt-24 ${darkMode ? 'bg-[#060608] text-white' : 'bg-slate-50 text-slate-900'}`}>
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black tracking-tighter uppercase italic">Register Neural Identity</h2>
          <p className="text-slate-400 mt-2 font-medium">Join the global network of fact-checkers.</p>
        </div>

        <div className="glass-card p-8 rounded-[2.5rem] border-white/5">
          <form onSubmit={handleSignup} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Agent Smith" 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl neural-input text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Agency Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="email" 
                  placeholder="name@agency.com" 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl neural-input text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-4">Secure Passphrase</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input 
                  type="password" 
                  placeholder="••••••••••••" 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl neural-input text-sm"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-2">
              <input type="checkbox" className="rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-600" required />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Agree to TruthLens protocols</span>
            </div>

            <button 
              type="submit" 
              className="w-full py-4 bg-purple-600 hover:bg-purple-700 rounded-2xl font-black tracking-tighter uppercase italic flex items-center justify-center gap-2 transition-all shadow-[0_10px_30px_rgba(124,58,237,0.2)]"
            >
              GENERATE IDENTITY <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 flex flex-col items-center gap-4">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Already Registered?</p>
            <Link 
              to="/login" 
              className="flex items-center gap-2 text-sm font-black tracking-tighter uppercase italic text-purple-500 hover:text-purple-400 transition-colors"
            >
              <LogIn className="w-4 h-4" /> AUTHORIZE SESSION
            </Link>
          </div>
        </div>

        <div className="mt-8 flex justify-center items-center gap-2 opacity-30 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-700">
          <Globe className="w-4 h-4" />
          <span className="text-[8px] font-black uppercase tracking-[0.3em]">Neural Verification Network: Active</span>
        </div>
      </motion.div>
    </div>
  );
}

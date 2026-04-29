import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Sun, Moon, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [darkMode, setDarkMode] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const saved = localStorage.getItem('truthlens-theme');
    if (saved !== null) {
      setDarkMode(saved === 'dark');
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('truthlens-theme', newMode ? 'dark' : 'light');
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Features', path: '/features' },
    { name: 'How it works', path: '/how-it-works' },
    { name: 'About', path: '/about' },
  ];

  const isDashboard = location.pathname === '/app';

  return (
    <nav className={`fixed top-0 left-0 w-full z-[100] px-8 py-6 transition-all duration-300 ${scrolled ? 'py-4' : 'py-6'}`}>
      <div className={`container mx-auto flex justify-between items-center glass-card px-8 py-4 rounded-3xl border transition-all duration-300 ${darkMode ? 'border-white/5 bg-[#0a0a0c]/80' : 'border-slate-200 bg-white/80'} backdrop-blur-xl ${scrolled ? 'shadow-2xl' : ''}`}>
        <Link to="/" className="flex items-center gap-3">
           <div className="p-2 bg-blue-600 rounded-xl">
             <Shield className="w-5 h-5 text-white" />
           </div>
           <span className={`font-black text-xl tracking-tighter uppercase italic transition-colors ${darkMode ? 'text-white' : 'text-slate-900'}`}>TruthLens <span className="text-blue-600">AI</span></span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8">
           {navLinks.map((link) => (
             <Link 
               key={link.path} 
               to={link.path} 
               className={`text-[10px] font-black uppercase tracking-widest transition-colors ${location.pathname === link.path ? 'text-blue-500' : (darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-blue-600')}`}
             >
               {link.name}
             </Link>
           ))}
        </div>

        <div className="flex items-center gap-6">
           <button 
             onClick={toggleTheme}
             className={`p-2.5 rounded-xl border transition-all ${darkMode ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
           >
             {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-blue-600" />}
           </button>
           
           {!isDashboard && (
             <div className="hidden md:flex items-center gap-6">
               <Link to="/login" className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-blue-600'}`}>Login</Link>
               <Link to="/signup" className="px-6 py-2.5 bg-blue-600 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-blue-700 transition-all text-white shadow-lg shadow-blue-600/20">
                 Sign Up
               </Link>
             </div>
           )}

           {isDashboard && (
             <div className="hidden md:flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-black text-[10px] text-white">NT</div>
             </div>
           )}

           <button 
             className="md:hidden p-2 text-slate-400"
             onClick={() => setIsMenuOpen(!isMenuOpen)}
           >
             {isMenuOpen ? <X /> : <Menu />}
           </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`md:hidden absolute top-full left-8 right-8 mt-4 glass-card p-8 rounded-[2rem] border ${darkMode ? 'border-white/5 bg-[#0a0a0c]' : 'border-slate-200 bg-white'} shadow-2xl z-50`}
          >
            <div className="flex flex-col gap-6">
               {navLinks.map((link) => (
                 <Link 
                   key={link.path} 
                   to={link.path} 
                   onClick={() => setIsMenuOpen(false)}
                   className="text-sm font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors"
                 >
                   {link.name}
                 </Link>
               ))}
               <div className="pt-6 border-t border-white/5 flex flex-col gap-4">
                 <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-sm font-black uppercase tracking-widest text-slate-400">Login</Link>
                 <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="py-4 bg-blue-600 rounded-2xl text-center text-sm font-black uppercase tracking-widest text-white">Sign Up</Link>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

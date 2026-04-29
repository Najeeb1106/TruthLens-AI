import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Search, 
  History, 
  LayoutDashboard, 
  LogOut, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  Globe2,
  Trash2,
  ChevronRight,
  Info,
  Maximize2,
  Menu,
  Activity
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useTheme } from '../hooks/useTheme';

// --- Constants ---
const API_BASE_URL = "http://127.0.0.1:8000";

// --- Types ---
interface PredictionResult {
  label: string;
  confidence: number;
  is_fake: boolean;
  language: string;
}

interface ForensicResult {
  prediction: PredictionResult;
  explanation_text: string;
  contributions: Array<{token: string, score: number}>;
}

// --- Mock Data ---
const SAMPLE_TEXTS = {
  en: [
    "The government has announced a new initiative to provide free internet access to all rural communities by 2025.",
    "A secret document leaked today suggests that the moon is actually made of high-density polymers manufactured in 1960."
  ],
  ur: [
    "حکومت نے 2025 تک تمام دیہی علاقوں کو مفت انٹرنیٹ فراہم کرنے کا اعلان کیا ہے۔",
    "آج منظر عام پر آنے والی ایک خفیہ دستاویز کے مطابق چاند حقیقت میں 1960 میں تیار کردہ پولیمر سے بنا ہے۔"
  ]
};

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick, collapsed }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-6 py-4 transition-all duration-300 group ${
      active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'group-hover:text-blue-500'}`} />
    {!collapsed && (
      <span className="font-bold text-[10px] uppercase tracking-widest whitespace-nowrap overflow-hidden text-ellipsis">{label}</span>
    )}
    {active && !collapsed && (
      <motion.div layoutId="activeTab" className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_#fff]" />
    )}
  </button>
);

const TokenHighlight = ({ token, score, language }: { token: string, score: number, language: string }) => {
  const isPositive = score > 0;
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`inline-block px-1.5 py-0.5 rounded-md text-sm font-bold transition-all border-b-2 mb-1 mr-1 ${
        isPositive 
          ? 'bg-rose-500/10 text-rose-500 border-rose-500/30' 
          : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
      } ${language === 'ur' ? 'font-urdu text-lg' : ''}`}
    >
      {token}
    </motion.span>
  );
};

export default function Dashboard() {
  const darkMode = useTheme();
  const [activeTab, setActiveTab] = useState('analyze');
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('en');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ForensicResult | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [stats, setStats] = useState({ total: 0, fake: 0, real: 0, fake_percentage: 0 });

  useEffect(() => {
    const savedHistory = localStorage.getItem('truthlens-history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const handleAnalyze = async () => {
    if (!text.trim() || text.length < 10) return;
    setIsAnalyzing(true);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/explain`, { text, language });
      const newResult = response.data;
      setResult(newResult);

      const newScan = {
        id: Date.now(),
        text: text.slice(0, 100) + "...",
        prediction: newResult.prediction.label,
        confidence: newResult.prediction.confidence,
        timestamp: new Date().toISOString(),
        language: newResult.prediction.language
      };

      const updatedHistory = [newScan, ...history].slice(0, 50);
      setHistory(updatedHistory);
      localStorage.setItem('truthlens-history', JSON.stringify(updatedHistory));
      fetchStats();
    } catch (error) {
      console.error("Analysis error:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm("Purge all session logs?")) {
      setHistory([]);
      localStorage.removeItem('truthlens-history');
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden pt-24 ${darkMode ? 'bg-[#060608] text-white' : 'bg-slate-50 text-slate-900'} font-sans transition-colors duration-500`}>
      
      {/* --- Sidebar --- */}
      <aside className={`fixed lg:relative z-50 h-screen transition-all duration-500 border-r ${darkMode ? 'border-white/5 bg-[#080808]' : 'border-slate-200 bg-white'} ${
        sidebarCollapsed ? 'w-20' : 'w-72'
      }`}>
        <div className="h-full flex flex-col">
          <div className="p-8 flex items-center gap-4">
             <div className="p-2 bg-blue-600 rounded-xl shrink-0">
               <Shield className="w-6 h-6 text-white" />
             </div>
             {!sidebarCollapsed && (
               <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-black text-xl tracking-tighter uppercase italic">
                 TruthLens <span className="text-blue-600">AI</span>
               </motion.span>
             )}
          </div>

          <nav className="flex-1 mt-8">
            <SidebarItem icon={LayoutDashboard} label="Neural Scan" active={activeTab === 'analyze'} onClick={() => setActiveTab('analyze')} collapsed={sidebarCollapsed} />
            <SidebarItem icon={History} label="Audit Logs" active={activeTab === 'history'} onClick={() => setActiveTab('history')} collapsed={sidebarCollapsed} />
            <SidebarItem icon={TrendingUp} label="Network Intel" active={activeTab === 'trends'} onClick={() => setActiveTab('trends')} collapsed={sidebarCollapsed} />
          </nav>

          <div className="p-4 border-t border-white/5">

            <Link to="/" className="w-full flex items-center gap-4 px-6 py-4 text-rose-500 hover:bg-rose-500/5 transition-colors group">
              <LogOut className="w-5 h-5" />
              {!sidebarCollapsed && <span className="font-bold text-[10px] uppercase tracking-widest">End Session</span>}
            </Link>
          </div>
        </div>
      </aside>

      {/* --- Main Content --- */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto relative">
        
        {/* Header */}
        <header className={`sticky top-0 z-40 px-8 py-6 flex items-center justify-between border-b ${darkMode ? 'border-white/5 bg-[#050505]/80' : 'border-slate-200 bg-white/80'} backdrop-blur-xl`}>
           <div className="flex items-center gap-6">
              <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className={`p-2 rounded-lg ${darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-100 hover:bg-slate-200'} transition-colors`}>
                <Menu className="w-5 h-5 text-slate-400" />
              </button>
              <div>
                <h1 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Forensic Guard v1.0.4</h1>
                <p className="text-xl font-bold tracking-tight">
                  {activeTab === 'analyze' ? 'Neural Verification Chamber' : 'System Intelligence Archive'}
                </p>
              </div>
           </div>

           <div className="flex items-center gap-4">
              <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full ${darkMode ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-100 border-emerald-200'} border`}>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Secure Node</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-black text-xs text-white">
                NT
              </div>
           </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === 'analyze' && (
              <motion.div 
                key="analyze"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid lg:grid-cols-12 gap-8"
              >
                {/* Input Area */}
                <div className="lg:col-span-7 space-y-6">
                  <div className={`glass-card p-8 rounded-[2.5rem] border ${darkMode ? 'border-white/5 shadow-2xl' : 'border-slate-200 shadow-xl bg-white'} relative overflow-hidden group`}>
                    <div className="absolute top-0 right-0 p-6">
                       <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ${darkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'} border`}>
                          <Globe2 className="w-4 h-4 text-blue-500" />
                          <select 
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            className="bg-transparent border-none text-[10px] font-black uppercase tracking-widest focus:ring-0 cursor-pointer"
                          >
                            <option value="en">English</option>
                            <option value="ur">Urdu</option>
                          </select>
                       </div>
                    </div>

                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 mb-6 flex items-center gap-2">
                       <Search className="w-4 h-4" /> Deep Scan Input
                    </h2>

                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder={language === 'en' ? "Inject news content for forensic analysis..." : "تجزیہ کے لیے خبر درج کریں..."}
                      dir={language === 'ur' ? 'rtl' : 'ltr'}
                      className={`w-full h-72 bg-transparent border-none focus:ring-0 text-lg leading-relaxed placeholder:text-slate-400 font-medium resize-none ${language === 'ur' ? 'font-urdu' : 'font-sans'}`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-4 mt-8 pt-8 border-t border-white/5">
                      <div className="flex gap-2">
                        {SAMPLE_TEXTS[language as keyof typeof SAMPLE_TEXTS].map((t, i) => (
                          <button 
                            key={i}
                            onClick={() => setText(t)}
                            className={`px-4 py-2 rounded-xl border ${darkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'} text-[10px] font-bold uppercase tracking-widest transition-all text-slate-400`}
                          >
                            Sample {i + 1}
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing || text.length < 10}
                        className="relative group px-10 py-5 bg-blue-600 rounded-2xl font-black uppercase tracking-widest text-[10px] text-white overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-[0_0_30px_rgba(37,99,235,0.4)]"
                      >
                        <span className="relative z-10 flex items-center gap-3">
                          {isAnalyzing ? (
                            <>NEURAL NODES SYNCING... <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div></>
                          ) : (
                            <>INITIATE DEEP SCAN <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                          )}
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className={`p-6 rounded-3xl border ${darkMode ? 'border-white/5 bg-white/[0.02]' : 'border-slate-200 bg-white'}`}>
                        <div className="flex items-center gap-3 mb-4">
                           <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500"><Info className="w-4 h-4" /></div>
                           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Architecture</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed font-medium">Fine-tuned XLM-RoBERTa base model for high-precision cross-lingual detection.</p>
                     </div>
                     <div className={`p-6 rounded-3xl border ${darkMode ? 'border-white/5 bg-white/[0.02]' : 'border-slate-200 bg-white'}`}>
                        <div className="flex items-center gap-3 mb-4">
                           <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500"><Maximize2 className="w-4 h-4" /></div>
                           <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Explainability</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed font-medium">SHAP (SHapley Additive exPlanations) values mapping local word contributions.</p>
                     </div>
                  </div>
                </div>

                {/* Results Column */}
                <div className="lg:col-span-5 space-y-6">
                  <AnimatePresence mode="wait">
                    {result ? (
                      <motion.div
                        key="result"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                      >
                        {/* Status Card */}
                        <div className={`p-8 rounded-[2.5rem] border ${
                          !result.prediction.is_fake 
                          ? 'bg-emerald-500/5 border-emerald-500/20' 
                          : 'bg-rose-500/5 border-rose-500/20'
                        }`}>
                          <div className="flex items-center justify-between mb-8">
                             <div className="flex items-center gap-4">
                               <div className={`p-4 rounded-2xl ${!result.prediction.is_fake ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'}`}>
                                 {!result.prediction.is_fake ? <CheckCircle2 className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
                               </div>
                               <div>
                                 <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Inference Result</h3>
                                 <span className={`text-4xl font-black tracking-tighter uppercase italic ${!result.prediction.is_fake ? 'text-emerald-500' : 'text-rose-500'}`}>
                                   {!result.prediction.is_fake ? 'Authentic' : 'Deception'}
                                 </span>
                               </div>
                             </div>
                             <div className="text-right">
                                <div className="text-3xl font-black tracking-tighter">{(result.prediction.confidence * 100).toFixed(1)}%</div>
                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Conf.</div>
                             </div>
                          </div>

                          <div className="space-y-3">
                             <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
                                <span>Probability Gradient</span>
                                <span>Level 4 Precision</span>
                             </div>
                             <div className="h-3 bg-black/20 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${result.prediction.confidence * 100}%` }}
                                  className={`h-full rounded-full ${!result.prediction.is_fake ? 'bg-emerald-500' : 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]'}`}
                                />
                             </div>
                          </div>
                        </div>

                        {/* Chart Card */}
                        <div className={`glass-card p-8 rounded-[2.5rem] border ${darkMode ? 'border-white/5' : 'border-slate-200 bg-white shadow-xl'}`}>
                           <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-8">Neural Contribution (SHAP)</h3>
                           <div className={`leading-relaxed mb-8 ${language === 'ur' ? 'font-urdu text-right' : 'font-sans'}`} dir={language === 'ur' ? 'rtl' : 'ltr'}>
                             {result.contributions.map((c, i) => (
                               <TokenHighlight key={i} token={c.token} score={c.score} language={language} />
                             ))}
                           </div>
                           <div className="h-48">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={result.contributions.slice(0, 10)}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                                  <XAxis dataKey="token" hide />
                                  <YAxis hide />
                                  <Tooltip 
                                    contentStyle={{ background: '#111', border: '1px solid #ffffff10', borderRadius: '12px', fontSize: '10px' }}
                                    cursor={{ fill: '#ffffff05' }}
                                  />
                                  <Bar dataKey="score">
                                    {result.contributions.slice(0, 10).map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.score > 0 ? '#f43f5e' : '#10b981'} />
                                    ))}
                                  </Bar>
                                </BarChart>
                              </ResponsiveContainer>
                           </div>
                           <p className="mt-6 text-[9px] font-bold text-slate-500 text-center uppercase tracking-widest">
                             Red items indicate deception weight, Green items indicate factual weight.
                           </p>
                        </div>
                      </motion.div>
                    ) : (
                      <div className={`h-full flex flex-col items-center justify-center p-12 text-center glass-card rounded-[2.5rem] border-dashed ${darkMode ? 'border-white/10' : 'border-slate-200'} opacity-50`}>
                        <div className={`w-20 h-20 ${darkMode ? 'bg-white/5' : 'bg-slate-100'} rounded-full flex items-center justify-center mb-6`}>
                           <Activity className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 uppercase italic tracking-tighter">System Idle</h3>
                        <p className="text-xs text-slate-500 max-w-xs mx-auto font-medium uppercase tracking-widest">Inject data into the neural chamber to begin analysis.</p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-end">
                   <div>
                      <h2 className="text-4xl font-black tracking-tighter uppercase italic">Neural Logs</h2>
                      <p className="text-slate-500 text-sm font-medium">Archived investigations from current session infrastructure.</p>
                   </div>
                   <button 
                     onClick={clearHistory}
                     className="px-6 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all flex items-center gap-2"
                   >
                     <Trash2 className="w-4 h-4" /> Purge Records
                   </button>
                </div>

                <div className="grid gap-4">
                  {history.length > 0 ? history.map((item, i) => (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      key={i}
                      className={`glass-card p-6 rounded-3xl border ${darkMode ? 'border-white/5 hover:border-white/10' : 'border-slate-200 bg-white'} transition-all group flex flex-col md:flex-row md:items-center gap-6`}
                    >
                      <div className={`w-14 h-14 rounded-2xl shrink-0 flex items-center justify-center ${
                        item.prediction !== 'Fake' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'
                      }`}>
                         {item.prediction !== 'Fake' ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                      </div>
                      <div className="flex-1">
                         <div className="flex items-center gap-3 mb-1">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${item.prediction !== 'Fake' ? 'text-emerald-500' : 'text-rose-500'}`}>
                               {item.prediction} Detection
                            </span>
                            <span className="text-[10px] font-bold text-slate-700 uppercase tracking-widest">•</span>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{new Date(item.timestamp).toLocaleString()}</span>
                         </div>
                         <p className="text-slate-400 text-sm font-medium line-clamp-1">{item.text}</p>
                      </div>
                      <div className="flex items-center gap-6">
                         <div className="text-right">
                            <div className="text-xl font-black tracking-tighter">{(item.confidence * 100).toFixed(0)}%</div>
                            <div className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Certainty</div>
                         </div>
                         <button className={`p-3 rounded-xl ${darkMode ? 'bg-white/5 hover:bg-blue-600' : 'bg-slate-100 hover:bg-blue-600 hover:text-white'} transition-all`}>
                           <ChevronRight className="w-5 h-5" />
                         </button>
                      </div>
                    </motion.div>
                  )) : (
                    <div className="py-32 text-center opacity-30">
                       <History className="w-16 h-16 mx-auto mb-6" />
                       <p className="text-xl font-black uppercase italic tracking-tighter">No forensic logs detected.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'trends' && (
               <motion.div key="trends" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12">
                  <div className="flex flex-col gap-2">
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic">Network <span className="text-blue-600">Intelligence</span></h2>
                    <p className="text-slate-500 font-medium">Real-time misinformation trend analysis across the TruthLens node network.</p>
                  </div>
                  
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className={`p-8 rounded-[2rem] border ${darkMode ? 'bg-white/5 border-white/5' : 'bg-white border-slate-200'} flex flex-col gap-2`}>
                       <span className="text-4xl font-black tracking-tighter">{stats.total}</span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total Scans</span>
                    </div>
                    <div className={`p-8 rounded-[2rem] border ${darkMode ? 'bg-rose-500/5 border-rose-500/10' : 'bg-rose-50 border-rose-100'} flex flex-col gap-2`}>
                       <span className="text-4xl font-black tracking-tighter text-rose-500">{stats.fake}</span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">Malicious Content</span>
                    </div>
                    <div className={`p-8 rounded-[2rem] border ${darkMode ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-emerald-50 border-emerald-100'} flex flex-col gap-2`}>
                       <span className="text-4xl font-black tracking-tighter text-emerald-500">{stats.real}</span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">Verified Factual</span>
                    </div>
                    <div className={`p-8 rounded-[2rem] border ${darkMode ? 'bg-blue-500/5 border-blue-500/10' : 'bg-blue-50 border-blue-100'} flex flex-col gap-2`}>
                       <span className="text-4xl font-black tracking-tighter text-blue-500">{stats.fake_percentage.toFixed(1)}%</span>
                       <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">Global Risk Factor</span>
                    </div>
                  </div>

                  <div className={`glass-card p-10 rounded-[3rem] border ${darkMode ? 'border-white/5' : 'border-slate-200 bg-white'} h-80`}>
                     <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-8">Attack Frequency Pulse (Synthetic)</h3>
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={[
                          { name: '00:00', val: 400 }, { name: '04:00', val: 300 },
                          { name: '08:00', val: 600 }, { name: '12:00', val: 800 },
                          { name: '16:00', val: 500 }, { name: '20:00', val: 700 },
                          { name: '23:59', val: 900 }
                        ]}>
                           <defs>
                              <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                                 <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <Tooltip />
                           <Area type="monotone" dataKey="val" stroke="#2563eb" fillOpacity={1} fill="url(#colorVal)" />
                        </AreaChart>
                     </ResponsiveContainer>
                  </div>
               </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

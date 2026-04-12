import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, X, CheckCircle, AlertTriangle, History, ShieldAlert, Clock } from 'lucide-react';

interface HistoryItem {
  id: string;
  text: string;
  prediction: string;
  confidence: number;
  timestamp: string;
}

export function DetectorSection() {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ status: 'REAL' | 'FAKE', confidence: number, explanation: string } | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch("http://localhost:8000/history?limit=5");
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setIsAnalyzing(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });

      if (!response.ok) {
        throw new Error("Failed to connect to the analysis server.");
      }

      const data = await response.json();
      
      setResult({
        status: data.prediction as 'REAL' | 'FAKE',
        confidence: Math.round(data.confidence * 100),
        explanation: data.prediction === 'FAKE' 
          ? "Our model detected patterns often found in misinformation, including sensationalist language or irregular semantic structures."
          : "The text appears to follow standard journalistic conventions and consistent factual formatting."
      });
      
      // Refresh history
      fetchHistory();
    } catch (err) {
      setError("Unable to analyze text. Please check if the backend is running.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClear = () => {
    setInput('');
    setResult(null);
    setError(null);
  };

  return (
    <div className="w-full">
      <section id="detector" className="py-20 px-6 max-w-5xl mx-auto w-full">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Input Area */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex-1 glass-card rounded-3xl p-6 md:p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <BrainCircuit className="w-6 h-6 text-indigo-400" />
              <h2 className="text-2xl font-semibold text-white">News Analyzer</h2>
            </div>
            
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full h-64 bg-slate-950/50 border border-slate-700/50 rounded-2xl p-4 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none mb-6 shadow-inner"
              placeholder="Paste your news article or headline here..."
            />
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3"
              >
                <AlertTriangle className="w-5 h-5 shrink-0" />
                {error}
              </motion.div>
            )}

            <div className="flex gap-4">
              <button 
                onClick={handleAnalyze}
                disabled={isAnalyzing || !input.trim()}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-all flex justify-center items-center gap-2 relative overflow-hidden shadow-lg shadow-indigo-500/20"
              >
                {isAnalyzing && (
                  <span className="absolute inset-0 bg-white/20 animate-pulse" />
                )}
                {isAnalyzing ? "Analyzing..." : "Analyze"}
              </button>
              <button 
                onClick={handleClear}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition-colors flex items-center justify-center border border-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Disclaimer */}
            <div className="mt-8 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl flex gap-3 items-start">
              <ShieldAlert className="w-5 h-5 text-amber-500/60 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-400 leading-relaxed italic">
                <span className="text-amber-500/80 font-semibold not-italic">Disclaimer:</span> This tool uses artificial intelligence to identify potential misinformation. Results should be used as a guideline and not as definitive proof. Always cross-reference with trusted sources.
              </p>
            </div>
          </motion.div>

          {/* Result Area */}
          <div className="flex-1 relative">
            <AnimatePresence mode="wait">
              {!result && !isAnalyzing && (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-700 rounded-3xl text-slate-500 bg-slate-900/20 backdrop-blur-sm"
                >
                  <BrainCircuit className="w-12 h-12 mb-4 opacity-50" />
                  <p>Enter a text and analyze it to see the prediction results here.</p>
                </motion.div>
              )}

              {isAnalyzing && (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full glass-card rounded-3xl p-8 flex flex-col items-center justify-center text-center border-indigo-500/30"
                >
                  <div className="relative w-20 h-20 mb-6">
                    <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
                    <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin" />
                    <BrainCircuit className="absolute inset-0 m-auto w-8 h-8 text-indigo-400 animate-pulse" />
                  </div>
                  <h3 className="text-xl font-medium text-slate-200">Processing with NLP Models...</h3>
                  <p className="text-slate-400 mt-2 text-sm">Evaluating structure, tone, and facts</p>
                </motion.div>
              )}

              {result && !isAnalyzing && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className={`h-full glass-card rounded-3xl p-8 relative overflow-hidden transition-all duration-500 ${
                    result.status === 'FAKE' ? 'border-red-500/30 shadow-[0_0_30px_rgba(248,113,113,0.15)]' : 'border-green-500/30 shadow-[0_0_30px_rgba(74,222,128,0.15)]'
                  }`}
                >
                  <div className={`absolute top-[-50px] right-[-50px] w-64 h-64 blur-[100px] rounded-full pointer-events-none opacity-20 ${
                    result.status === 'FAKE' ? 'bg-red-500' : 'bg-green-500'
                  }`} />

                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-8">
                      <div className={`p-4 rounded-2xl ${
                        result.status === 'FAKE' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                      }`}>
                        {result.status === 'FAKE' ? <AlertTriangle className="w-8 h-8" /> : <CheckCircle className="w-8 h-8" />}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-1">Prediction</h3>
                        <p className={`text-4xl font-bold tracking-tight ${
                          result.status === 'FAKE' ? 'text-red-400 drop-shadow-[0_0_15px_rgba(248,113,113,0.3)]' : 'text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]'
                        }`}>
                          {result.status}
                        </p>
                      </div>
                    </div>

                    <div className="mb-8 p-4 bg-slate-900/60 rounded-2xl border border-white/5">
                      <div className="flex justify-between text-sm mb-3">
                        <span className="text-slate-400">Confidence Score</span>
                        <span className="font-semibold text-white text-lg leading-none">{result.confidence}%</span>
                      </div>
                      <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${result.confidence}%` }}
                          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                          className={`h-full rounded-full ${
                            result.status === 'FAKE' ? 'bg-gradient-to-r from-red-600 to-red-400' : 'bg-gradient-to-r from-green-600 to-green-400'
                          }`}
                        />
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-slate-400 mb-3 flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4" /> Reasoning
                      </h4>
                      <p className="text-slate-300 leading-relaxed text-sm bg-slate-900/40 p-4 rounded-xl border border-slate-700/50 backdrop-blur-md">
                        {result.explanation}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* History Section */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-3 mb-8">
          <History className="w-6 h-6 text-indigo-400" />
          <h2 className="text-2xl font-semibold text-white">Recent Analyses</h2>
        </div>

        {history.length === 0 ? (
          <div className="p-12 glass-card rounded-3xl text-center text-slate-500">
            <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No analysis history found in the database.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {history.map((item) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-card rounded-2xl p-5 border-slate-700/30 hover:border-indigo-500/30 transition-colors group"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${
                    item.prediction === 'FAKE' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                  }`}>
                    {item.prediction}
                  </span>
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-slate-300 text-sm line-clamp-2 mb-3 font-medium leading-relaxed">
                  "{item.text}"
                </p>
                <div className="flex items-center justify-between">
                  <div className="text-[11px] text-slate-500">
                    Confidence: <span className="text-slate-300 font-semibold">{Math.round(item.confidence * 100)}%</span>
                  </div>
                  <div className="h-1.5 w-24 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${item.prediction === 'FAKE' ? 'bg-red-500' : 'bg-green-500'}`}
                      style={{ width: `${item.confidence * 100}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

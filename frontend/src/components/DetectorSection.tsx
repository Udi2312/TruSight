import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, X, CheckCircle, AlertTriangle } from 'lucide-react';

export function DetectorSection() {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ status: 'REAL' | 'FAKE', confidence: number, explanation: string } | null>(null);

  const handleAnalyze = () => {
    if (!input.trim()) return;
    setIsAnalyzing(true);
    // Mock API call
    setTimeout(() => {
      const isFake = Math.random() > 0.5;
      setResult({
        status: isFake ? 'FAKE' : 'REAL',
        confidence: Math.floor(Math.random() * 20) + 75,
        explanation: isFake 
          ? "The text contains highly emotionally charged language, lacks credible sources, and matches patterns found in known disinformation campaigns." 
          : "The text is well-structured, cites verifiable sources, and aligns with factual reporting standards from reliable news outlets."
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  const handleClear = () => {
    setInput('');
    setResult(null);
  };

  return (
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
  );
}

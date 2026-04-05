import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[10%] left-[20%] w-96 h-96 bg-indigo-500/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-pulse transition-all duration-1000" />
      <div className="absolute top-[30%] right-[20%] w-96 h-96 bg-purple-500/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-pulse transition-all duration-1000 delay-700" />
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 text-sm font-medium text-indigo-300 mb-8 shadow-lg shadow-indigo-900/20 backdrop-blur-md">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered News Verification</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-white">
            Detect Fake News <br className="hidden md:block" />
            <span className="text-gradient">Instantly using AI</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            Paste any news article or headline and let our advanced NLP models determine its authenticity with detailed reasoning and confidence scores.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#detector" className="inline-flex justify-center items-center gap-2 px-8 py-4 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-all hover:scale-105 active:scale-95 shadow-lg shadow-indigo-500/25">
              Try Now
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

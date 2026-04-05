import { motion } from 'framer-motion';
import { Newspaper, Brain } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="py-24 px-6 relative max-w-5xl mx-auto w-full">
      <div className="glass-card rounded-[3rem] p-8 md:p-16 overflow-hidden relative border border-white/10 shadow-2xl">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">The Battle Against <span className="text-red-400">Misinformation</span></h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              In an era where information spreads at the speed of light, fake news has become a critical challenge. It manipulates public opinion, ruins reputations, and distorts the truth.
            </p>
            <p className="text-slate-300 leading-relaxed">
              We leverage advanced <strong className="text-indigo-400 font-medium">Artificial Intelligence</strong> to combat this. Our NLP models analyze linguistic patterns, cross-reference factual structures, and detect emotional manipulation to provide you with a reliable authenticity score.
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col gap-6"
          >
            <div className="glass-panel p-6 rounded-3xl flex items-start gap-4 hover:bg-slate-800/40 transition-colors border border-white/5">
              <div className="p-3 bg-red-500/10 rounded-2xl text-red-400 shrink-0 shadow-inner">
                <Newspaper className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-white mb-2">The Problem</h4>
                <p className="text-sm text-slate-400">Sensationalism and fabricated articles designed to deceive readers and generate clicks.</p>
              </div>
            </div>
            
            <div className="glass-panel p-6 rounded-3xl flex items-start gap-4 hover:bg-slate-800/40 transition-colors border border-white/5">
              <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400 shrink-0 shadow-inner">
                <Brain className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-white mb-2">Our Solution</h4>
                <p className="text-sm text-slate-400">Deep learning algorithms trained to separate facts from fiction with high precision and transparency.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

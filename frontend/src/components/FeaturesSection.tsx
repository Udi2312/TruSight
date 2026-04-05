import { motion } from 'framer-motion';
import { Zap, ShieldCheck, Activity, Lock } from 'lucide-react';

const features = [
  {
    icon: <Activity className="w-6 h-6 text-indigo-400" />,
    title: "Real-time Analysis",
    description: "Results delivered instantly as you paste, analyzing text composition without delay."
  },
  {
    icon: <ShieldCheck className="w-6 h-6 text-purple-400" />,
    title: "High Accuracy Models",
    description: "Powered by state-of-the-art machine learning models trained on millions of news sources."
  },
  {
    icon: <Zap className="w-6 h-6 text-blue-400" />,
    title: "NLP-based Processing",
    description: "Deep semantic understanding extracts context, sentiment, and structural anomalies."
  },
  {
    icon: <Lock className="w-6 h-6 text-emerald-400" />,
    title: "Secure & Fast",
    description: "Your data is processed ephemerally and never stored, ensuring complete privacy."
  }
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-6 relative max-w-7xl mx-auto w-full">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white">Why Choose <span className="text-gradient">TruSight?</span></h2>
        <p className="text-slate-400 max-w-2xl mx-auto">Our platform combines speed, precision, and privacy to deliver the most reliable news verification system available.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1, duration: 0.5 }}
            className="glass-card rounded-3xl p-6 group hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-6 border border-slate-700/50 group-hover:scale-110 transition-transform duration-300 shadow-inner">
              {feature.icon}
            </div>
            <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

import { ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export function Header() {
  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 w-full z-50 glass-panel border-b border-white/5 px-6 py-4"
    >
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-8 h-8 text-indigo-400" />
          <span className="text-xl font-bold text-white tracking-wide">Tru<span className="text-indigo-400">Sight</span></span>
        </div>
        <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-300">
          <a href="#detector" className="hover:text-white transition-colors">Detector</a>
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#about" className="hover:text-white transition-colors">About</a>
        </nav>
      </div>
    </motion.header>
  );
}

import { ShieldAlert } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';

export function Footer() {
  return (
    <footer className="border-t border-white/10 mt-20 bg-slate-950/50 backdrop-blur-md pb-8 pt-16 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-indigo-400" />
          <span className="text-lg font-bold text-white tracking-wide">Tru<span className="text-indigo-400">Sight</span></span>
        </div>

        <p className="text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} TruSight Detection System. All rights reserved.
        </p>

        <div className="flex gap-4">
          <a href="#" className="p-2 bg-slate-900 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors border border-slate-800">
            <FaGithub className="w-5 h-5" />
          </a>
          <a href="#" className="p-2 bg-slate-900 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors border border-slate-800">
            <FaLinkedin className="w-5 h-5" />
          </a>
        </div>
        
      </div>
    </footer>
  );
}

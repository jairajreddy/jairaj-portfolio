import React from 'react';
import { Heart } from 'lucide-react';

export default function Footer({ name }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-8 relative overflow-hidden border-t border-white/5 bg-black/40 backdrop-blur-md">
      {/* Background neon strip */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent shadow-[0_0_8px_#A855F7]" />
      
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left select-none">
        <div>
          <p className="text-xs font-mono text-gray-500">
            © {currentYear} ALL SYSTEM CHANNELS RESERVED.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold tracking-widest text-white uppercase">
          <span>Designed & Developed by</span>
          <span className="text-primary text-glow">{name || 'Jairaj Reddy'}</span>
          <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 animate-heartbeat shrink-0 ml-1" />
        </div>
      </div>
    </footer>
  );
}

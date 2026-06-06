import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

export default function Hero({ profile, socials, isAdmin, onViewResume }) {
  const [typedText, setTypedText] = useState('');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const phrases = [
    "Building AI Solutions",
    "Creating Intelligent Systems",
    "Developing Modern Applications"
  ];

  const typingSpeed = 100;
  const deletingSpeed = 50;
  const delayBetweenPhrases = 2000;

  useEffect(() => {
    let timer;
    const currentPhrase = phrases[phraseIdx];

    if (isDeleting) {
      timer = setTimeout(() => {
        setTypedText(currentPhrase.substring(0, typedText.length - 1));
      }, deletingSpeed);
    } else {
      timer = setTimeout(() => {
        setTypedText(currentPhrase.substring(0, typedText.length + 1));
      }, typingSpeed);
    }

    if (!isDeleting && typedText === currentPhrase) {
      timer = setTimeout(() => setIsDeleting(true), delayBetweenPhrases);
    } else if (isDeleting && typedText === '') {
      setIsDeleting(false);
      setPhraseIdx((prev) => (prev + 1) % phrases.length);
    }

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, phraseIdx]);

  return (
    <section className="relative min-h-screen flex flex-col justify-center items-center px-4 overflow-hidden pt-16 bg-grid-cyber">
      {/* Background cyber radial glow */}
      <div className="absolute w-[600px] h-[600px] bg-primary/5 rounded-full filter blur-[150px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      
      {/* Cinematic purple lightning energy effects */}
      <div className="absolute inset-0 bg-primary/2 opacity-[0.02] pointer-events-none animate-lightning-flash" />

      {/* Decorative Cyber HUD Frame elements */}
      <div className="absolute top-24 left-8 right-8 hidden lg:flex justify-between text-gray-600 font-mono text-[10px] pointer-events-none uppercase">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span>SYS_INIT: OK</span>
        </div>
        <div>LOC_COORD: 17.3850 N, 78.4867 E</div>
      </div>

      <div className="max-w-4xl text-center space-y-6 z-10 select-none">
        {/* Futuristic Status Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/20 backdrop-blur-md animate-pulse">
          <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]" />
          <span className="text-[10px] font-orbitron tracking-widest text-glow text-primary uppercase font-bold">
            Systems Online
          </span>
        </div>

        {/* Huge Bold Title */}
        <h1 className="text-5xl md:text-8xl font-black font-orbitron tracking-tighter leading-none">
          <span className="text-white">{(profile.name || "Jairaj").split(' ')[0].toUpperCase()}</span>{' '}
          <span className="bg-gradient-to-r from-primary via-glow to-secondary bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            {(profile.name || "Reddy").split(' ').slice(1).join(' ').toUpperCase()}
          </span>
        </h1>

        {/* Roles list */}
        <div className="text-sm md:text-xl font-orbitron font-semibold text-gray-400 tracking-wider flex flex-wrap justify-center gap-2 md:gap-4 uppercase">
          {(profile.role || "AI Engineer | Full Stack Developer | ML Enthusiast").split('|').map((role, rIdx) => (
            <span key={rIdx} className="px-2 md:px-4 text-glow border-l first:border-l-0 border-white/10">
              {role.trim()}
            </span>
          ))}
        </div>

        {/* Type writer effect */}
        <div className="h-8 md:h-12 flex items-center justify-center font-mono text-base md:text-2xl text-glow text-primary">
          <span>&gt; {typedText}</span>
          <span className="animate-ping ml-1 font-bold text-glow">|</span>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
          <button
            onClick={onViewResume}
            className="w-full sm:w-auto px-8 py-3.5 bg-primary/10 hover:bg-primary/20 border border-primary/50 text-white font-orbitron tracking-widest rounded-xl transition-all duration-300 hover:shadow-neon-purple text-xs uppercase flex items-center justify-center gap-2 group"
          >
            <Sparkles className="w-4 h-4 text-glow" />
            View My Resume
          </button>

          <a
            href="#contact"
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-primary to-secondary hover:from-secondary hover:to-primary text-white font-orbitron tracking-widest rounded-xl transition-all duration-300 shadow-neon-purple hover:shadow-neon-glow text-xs uppercase flex items-center justify-center gap-2"
          >
            Contact Me
          </a>
        </div>
      </div>

      {/* Down Scroll Indicator */}
      <div className="absolute bottom-6 animate-bounce">
        <a href="#about" className="text-gray-500 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </a>
      </div>
    </section>
  );
}

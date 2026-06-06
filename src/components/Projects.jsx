import React, { useRef } from 'react';
import { ExternalLink, AlertTriangle, Image as ImageIcon, Plus } from 'lucide-react';
import { Github } from './BrandIcons';
import { getGoogleDriveDirectLink } from '../utils/googleDriveHelper';

// Pure React 3D Tilt Card wrapper
function TiltCard({ children, className, ...props }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((centerY - y) / centerY) * 10;
    const rotateY = ((x - centerX) / centerX) * 10;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`${className} transition-all duration-200 ease-out`}
      style={{ transformStyle: 'preserve-3d' }}
      {...props}
    >
      {children}
    </div>
  );
}

export default function Projects({ projects, onOpenHud, isAdmin }) {
  return (
    <section id="projects" className="py-24 relative overflow-hidden px-4 max-w-6xl mx-auto">
      {/* Background glow highlights */}
      <div className="absolute w-[500px] h-[500px] bg-secondary/5 rounded-full filter blur-[120px] left-0 bottom-10 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2">
        <span className="badge-cyber">INNOVATIONS</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          Featured <span className="bg-gradient-to-r from-primary to-glow bg-clip-text text-transparent">Projects</span>
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      {/* Grid of Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <TiltCard 
            key={proj.id}
            className="glass-card border-white/5 flex flex-col justify-between h-[450px]"
          >
            {/* Project Image Container */}
            <div className="relative h-44 bg-black/80 flex items-center justify-center overflow-hidden group/img border-b border-white/5">
              {proj.image ? (
                <img 
                  src={getGoogleDriveDirectLink(proj.image)} 
                  alt={proj.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110"
                />
              ) : isAdmin ? (
                <div 
                  onClick={() => onOpenHud('projects')}
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center cursor-pointer bg-white/2 hover:bg-primary/5 transition-all text-gray-500 hover:text-primary"
                >
                  <AlertTriangle className="w-8 h-8 mb-2 text-glow animate-pulse text-amber-500" />
                  <span className="text-[10px] font-orbitron font-bold uppercase tracking-wider text-white">Project Screenshot Missing</span>
                  <span className="text-[9px] font-mono text-gray-500 mt-1">Please upload screenshots or project images in command deck.</span>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-secondary/10 text-primary">
                  <ImageIcon className="w-8 h-8 text-glow opacity-60 animate-pulse" />
                  <span className="text-[10px] font-orbitron font-bold uppercase tracking-widest text-white/50 mt-2">DEPLOYED NODE</span>
                </div>
              )}
              {/* Overlay glow */}
              <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-60" />
            </div>

            {/* Content Body */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold font-orbitron text-white tracking-wide truncate">{proj.title}</h3>
                
                {/* Tech Pills */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {proj.tech.map((t, tIdx) => (
                    <span key={tIdx} className="text-[8px] font-mono bg-primary/10 border border-primary/20 text-glow text-primary px-1.5 py-0.5 rounded uppercase">
                      {t}
                    </span>
                  ))}
                </div>

                <p className="text-gray-400 text-xs mt-3 leading-relaxed line-clamp-3 font-sans">
                  {proj.description}
                </p>
              </div>

              {/* Warnings and Buttons */}
              <div className="space-y-3 mt-4">
                {/* Data missing checks (Admin Only) */}
                {(!proj.github || !proj.demo) && isAdmin && (
                  <div 
                    onClick={() => onOpenHud('projects')}
                    className="p-2 bg-amber-500/5 border border-amber-500/20 rounded-lg flex items-center gap-1.5 text-amber-400 font-mono text-[9px] cursor-pointer hover:border-amber-500/40"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">LINKS UNRESOLVED. CLICK HERE TO MAP TARGETS.</span>
                  </div>
                )}

                <div className="flex gap-3">
                  {(proj.github || isAdmin) && (
                    <button
                      onClick={() => {
                        if (proj.github) {
                          window.open(proj.github, '_blank');
                        } else {
                          onOpenHud('projects');
                        }
                      }}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-orbitron tracking-widest uppercase transition-all flex items-center justify-center gap-1.5 border ${
                        proj.github 
                          ? 'border-white/10 hover:border-primary/50 text-white bg-white/5 hover:bg-primary/5' 
                          : 'border-amber-500/30 text-amber-300 bg-amber-500/5 hover:bg-amber-500/10'
                      }`}
                    >
                      <Github className="w-3.5 h-3.5" />
                      GitHub
                    </button>
                  )}

                  {(proj.demo || isAdmin) && (
                    <button
                      onClick={() => {
                        if (proj.demo) {
                          window.open(proj.demo, '_blank');
                        } else {
                          onOpenHud('projects');
                        }
                      }}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-orbitron tracking-widest uppercase transition-all flex items-center justify-center gap-1.5 border ${
                        proj.demo 
                          ? 'border-white/10 hover:border-primary/50 text-white bg-white/5 hover:bg-primary/5' 
                          : 'border-amber-500/30 text-amber-300 bg-amber-500/5 hover:bg-amber-500/10'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Live Demo
                    </button>
                  )}
                </div>
              </div>
            </div>
          </TiltCard>
        ))}

        {/* Add Project Card trigger (Admin Only) */}
        {isAdmin && (
          <div 
            onClick={() => onOpenHud('projects')}
            className="glass-card border-dashed border-white/10 hover:border-primary/40 p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-black/20 hover:bg-black/40 transition-all h-[450px] group"
          >
            <div className="w-12 h-12 rounded-full border border-dashed border-white/20 group-hover:border-primary/50 flex items-center justify-center text-gray-500 group-hover:text-primary transition-all mb-4 group-hover:scale-110">
              <Plus className="w-6 h-6 animate-pulse" />
            </div>
            <h4 className="font-orbitron font-bold text-sm text-white tracking-widest uppercase mb-1">INJECT NEW NODE</h4>
            <p className="text-xs text-gray-500 max-w-[200px] leading-relaxed">Add a custom software release or ML network project to the grid.</p>
          </div>
        )}
      </div>
    </section>
  );
}

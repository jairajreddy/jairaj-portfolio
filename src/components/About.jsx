import React from 'react';
import { Award, Briefcase, GraduationCap, Code2, AlertTriangle, UploadCloud } from 'lucide-react';

export default function About({ portfolioData, onOpenHud, isAdmin }) {
  const { profile, projects, certificates, achievements } = portfolioData;

  // Compute stats
  const projectsCount = projects.length || 0;
  const certsCount = certificates.length || 0;
  const hackathonsCount = achievements.filter(a => a.category === 'Hackathon').length || 0;
  
  // Calculate unique technologies from projects
  const uniqueTech = new Set();
  projects.forEach(p => p.tech.forEach(t => uniqueTech.add(t)));
  const techCount = uniqueTech.size || 12; // fallback to 12 if projects empty

  const statCards = [
    {
      id: 'projects',
      label: 'Projects Completed',
      value: projectsCount,
      icon: Briefcase,
      color: 'from-purple-500 to-indigo-500'
    },
    {
      id: 'certificates',
      label: 'Certificates Earned',
      value: certsCount,
      icon: Award,
      color: 'from-fuchsia-500 to-purple-500',
      warning: certsCount === 0
    },
    {
      id: 'hackathons',
      label: 'Hackathons Won/Run',
      value: hackathonsCount,
      icon: Code2,
      color: 'from-violet-500 to-purple-500'
    },
    {
      id: 'technologies',
      label: 'Technologies Learned',
      value: techCount,
      icon: GraduationCap,
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <section id="about" className="py-24 relative overflow-hidden px-4 max-w-6xl mx-auto">
      {/* Glow highlight */}
      <div className="absolute w-[400px] h-[400px] bg-secondary/5 rounded-full filter blur-[100px] -left-20 top-20 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2">
        <span className="badge-cyber">BIO PROFILE</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          About <span className="bg-gradient-to-r from-primary to-glow bg-clip-text text-transparent">Me</span>
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Bio Text Column */}
        <div className="lg:col-span-7 space-y-6">
          <h3 className="text-xl md:text-2xl font-bold font-orbitron text-white leading-snug">
            B.Tech CSE Student specializing in <span className="text-glow text-primary">AI Systems for Visual Intelligence</span>
          </h3>

          <p className="text-gray-400 text-sm md:text-base leading-relaxed font-sans">
            {profile.bio || "I am a dedicated Computer Science student with a passionate drive for AI engineering, machine learning pipelines, and robust full-stack development. I enjoy building responsive digital solutions that bring intelligent predictions to user-centered systems."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="p-4 bg-white/5 border border-white/5 rounded-xl hover:border-primary/20 transition-all">
              <span className="text-xs font-orbitron font-semibold text-white block mb-1">Visual Intelligence Focus</span>
              <p className="text-xs text-gray-400">Deploying deep convolutional networks and YOLO structures for robust visual object detection, recognition, and crowd analysis.</p>
            </div>
            <div className="p-4 bg-white/5 border border-white/5 rounded-xl hover:border-primary/20 transition-all">
              <span className="text-xs font-orbitron font-semibold text-white block mb-1">DSA & Problem Solving</span>
              <p className="text-xs text-gray-400">Regular competitor on platforms like LeetCode and CodeChef. Passionate about algorithms optimization and time-complexity reduction.</p>
            </div>
          </div>
        </div>

        {/* Stats Column */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div 
                key={card.id}
                className="glass-card glass-card-hover p-5 flex flex-col justify-between h-40 border-white/5 relative group"
              >
                {/* Glowing corner node */}
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary/40" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-primary/40" />

                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5 text-glow" />
                  </div>
                  <span className="text-3xl font-extrabold font-orbitron text-white text-glow">
                    {card.value}
                  </span>
                </div>

                <span className="text-[10px] font-orbitron font-bold tracking-wider text-gray-400 uppercase mt-auto leading-tight">
                  {card.label}
                </span>

                {card.warning && isAdmin && (
                  <div className="absolute inset-0 bg-[#07070a]/95 border border-amber-500/20 rounded-2xl p-4 flex flex-col justify-between z-10 animate-fade-in">
                    <div className="flex items-start gap-2 text-amber-400 font-mono text-[9px] leading-relaxed">
                      <AlertTriangle className="w-4.5 h-4.5 shrink-0 animate-bounce" />
                      <span>NO CERTIFICATE DIRECTORY DETECTED IN ACTIVE PORTFOLIO NODE.</span>
                    </div>
                    <button
                      onClick={() => onOpenHud('documents')}
                      className="w-full py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 rounded-lg text-[9px] font-orbitron tracking-widest text-amber-300 transition-all uppercase flex items-center justify-center gap-1"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      Upload Certificates
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Inline certificate missing alert banner if certs are empty (secondary notification) */}
      {certsCount === 0 && isAdmin && (
        <div className="mt-12 p-4 glass-card border-amber-500/20 bg-amber-500/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white font-orbitron uppercase tracking-wider">Certificates Unlinked</p>
              <p className="text-xs text-gray-400 font-mono mt-0.5">Please upload your certificates so I can display them professionally.</p>
            </div>
          </div>
          <button
            onClick={() => onOpenHud('documents')}
            className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-[10px] font-orbitron tracking-widest text-amber-300 uppercase rounded-lg transition-all"
          >
            Upload Area
          </button>
        </div>
      )}
    </section>
  );
}

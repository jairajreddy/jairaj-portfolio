import React from 'react';

// Custom SVG symbols for each technology to maintain a cohesive, high-tech neon style
const SkillIcons = {
  python: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14.25.18c.9 0 1.66.73 1.66 1.65v2.77h-3.7c-1.37 0-2.48 1.1-2.48 2.47v1.85h-3.7c-.9 0-1.66-.73-1.66-1.66V3.69c0-.9.76-1.66 1.66-1.66h5.54V1.1c0-.5.42-.92.93-.92zm-5.54 13.3c0-.9.73-1.66 1.66-1.66h3.7v-2.48c0-1.37 1.1-2.48 2.47-2.48h3.7c.9 0 1.66.74 1.66 1.67v3.69c0 .9-.73 1.66-1.66 1.66h-5.54v1.1c0 .5-.42.92-.93.92-.9 0-1.66-.73-1.66-1.65v-2.77zm4.16-9.14a.7.7 0 110-1.4.7.7 0 010 1.4zm2.77 11.08a.7.7 0 110-1.4.7.7 0 010 1.4z" />
    </svg>
  ),
  java: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17c0 1.5-1.5 3-3.75 3S2.25 18.5 2.25 17m7.5 0c0-1.5-1.5-3-3.75-3S2.25 15.5 2.25 17m7.5 0v-4.5c0-.9-.7-1.6-1.6-1.6h-4.3c-.9 0-1.6.7-1.6 1.6V17m19.5 0c0 1.5-1.5 3-3.75 3s-3.75-1.5-3.75-3m7.5 0c0-1.5-1.5-3-3.75-3s-3.75 1.5-3.75 3m7.5 0v-4.5c0-.9-.7-1.6-1.6-1.6h-4.3c-.9 0-1.6.7-1.6 1.6V17M6.75 6.75a3 3 0 00-3 3v3.75m13.5-6.75a3 3 0 013 3v3.75" />
    </svg>
  ),
  c: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.75 9.75 0 006.74-2.74L15.75 15A6 6 0 1115.75 9l2.99-3.26A9.75 9.75 0 1012 21z" />
    </svg>
  ),
  javascript: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
      <path d="M0 0h24v24H0V0zm21.6 19.2c0-1.8-1-2.9-2.9-3.6-1.3-.5-2-.8-2-1.4 0-.5.4-.8 1-.8.7 0 1.2.4 1.4 1.1h2.2c-.3-1.8-1.5-3-3.6-3-2.1 0-3.6 1.2-3.6 3 0 1.7 1.1 2.7 3.2 3.4 1.4.5 1.8.9 1.8 1.4 0 .6-.5.9-1.2.9-.9 0-1.5-.5-1.7-1.4h-2.3c.3 2.1 1.7 3.3 4 3.3 2.4-.1 3.8-1.2 3.8-3.3zm-8.8 1.9c0-1-.3-1.7-1-2.1-.8-.5-1.5-.6-2.5-.6v4.6c1 0 1.9-.1 2.5-.6.7-.4 1-1.2 1-2.3zm2.2.1c0 2-1.2 3.3-3.7 3.3H5.1v-2.3h1.8v-7h4.4c2.5 0 3.7 1.2 3.7 3.3l-.2 2.7z" />
    </svg>
  ),
  react: (
    <svg className="w-8 h-8 animate-spin" style={{ animationDuration: '12s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <ellipse rx="10" ry="4.5" cx="12" cy="12" />
      <ellipse rx="10" ry="4.5" cx="12" cy="12" transform="rotate(60 12 12)" />
      <ellipse rx="10" ry="4.5" cx="12" cy="12" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  ),
  html: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21l-8-2.5 1.5-14h13l1.5 14L12 21z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 8h6v3H9.5l-.2 2H15v3l-3 1-3-1-.2-2.5" />
    </svg>
  ),
  css: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21l-8-2.5 1.5-14h13l1.5 14L12 21z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 8H9v4.5h5.5l-.2 2.5-2.3.8-2.3-.8-.1-1.5" />
    </svg>
  ),
  springboot: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15.5l-4.5-4.5.78-.78L11 15.94l6.72-6.72.78.78L11 17.5z" />
    </svg>
  ),
  nodejs: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zm0 0v18m0-18L4 7.5M12 21l8-4.5" />
    </svg>
  ),
  expressjs: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  mysql: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.2 3.6 4 8 4s8-1.8 8-4V7M4 7c0 2.2 3.6 4 8 4s8-1.8 8-4M4 7c0-2.2 3.6-4 8-4s8 1.8 8 4m-16 5c0 2.2 3.6 4 8 4s8-1.8 8-4" />
    </svg>
  ),
  postgresql: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16v14H4V5zM4 10h16M10 5v14" />
    </svg>
  ),
  mongodb: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C7 7 7 13 12 22c5-9 5-15 0-20z" />
    </svg>
  ),
  pytorch: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  ),
  aws: (
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a9 9 0 0015 0M21 12c0-4.4-3.6-8-8-8a8 8 0 00-6.7 3.6" />
    </svg>
  ),
  aiml: (
    <svg className="w-8 h-8 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a6 6 0 100-12 6 6 0 000 12z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v4m0 12v4M2 12h4m12 0h4" />
    </svg>
  )
};

export default function Skills({ skills }) {
  const fallbackSkillDomains = [
    {
      title: 'Full Stack Engineering',
      description: 'Web Architecture, API frameworks & User Interface designs.',
      skills: [
        { name: 'JavaScript', id: 'javascript', glow: 'shadow-[0_0_15px_#f7df1e]/40 text-[#f7df1e]' },
        { name: 'ReactJS', id: 'react', glow: 'shadow-[0_0_15px_#61dafb]/40 text-[#61dafb]' },
        { name: 'Spring Boot', id: 'springboot', glow: 'shadow-[0_0_15px_#6db33f]/40 text-[#6db33f]' },
        { name: 'NodeJS', id: 'nodejs', glow: 'shadow-[0_0_15px_#339933]/40 text-[#339933]' },
        { name: 'ExpressJS', id: 'expressjs', glow: 'shadow-[0_0_15px_#ffffff]/20 text-white' },
        { name: 'HTML5', id: 'html', glow: 'shadow-[0_0_15px_#e34f26]/40 text-[#e34f26]' },
        { name: 'CSS3', id: 'css', glow: 'shadow-[0_0_15px_#1572b6]/40 text-[#1572b6]' },
        { name: 'Java', id: 'java', glow: 'shadow-[0_0_15px_#007396]/40 text-[#007396]' },
        { name: 'C', id: 'c', glow: 'shadow-[0_0_15px_#a8b9cc]/40 text-[#a8b9cc]' },
      ]
    },
    {
      title: 'AI / Machine Learning',
      description: 'Neural networks, mathematical optimization & visual intelligence classifiers.',
      skills: [
        { name: 'Python', id: 'python', glow: 'shadow-[0_0_15px_#3776ab]/40 text-[#3776ab]' },
        { name: 'PyTorch', id: 'pytorch', glow: 'shadow-[0_0_15px_#ee4c2c]/40 text-[#ee4c2c]' },
        { name: 'Machine Learning', id: 'aiml', glow: 'shadow-[0_0_15px_#c084fc]/40 text-[#c084fc]' },
        { name: 'Deep Learning', id: 'aiml', glow: 'shadow-[0_0_15px_#a855f7]/40 text-[#a855f7]' },
        { name: 'Data Analysis', id: 'aiml', glow: 'shadow-[0_0_15px_#7c3aed]/40 text-[#7c3aed]' },
      ]
    },
    {
      title: 'Database Systems',
      description: 'Relational databases schema design, key indexes & document caches.',
      skills: [
        { name: 'MySQL', id: 'mysql', glow: 'shadow-[0_0_15px_#00758f]/40 text-[#00758f]' },
        { name: 'PostgreSQL', id: 'postgresql', glow: 'shadow-[0_0_15px_#336791]/40 text-[#336791]' },
        { name: 'MongoDB', id: 'mongodb', glow: 'shadow-[0_0_15px_#47a248]/40 text-[#47a248]' },
      ]
    },
    {
      title: 'Cloud Infrastructure',
      description: 'Deployments, cloud scale storage, and serverless execution.',
      skills: [
        { name: 'AWS', id: 'aws', glow: 'shadow-[0_0_15px_#ff9900]/40 text-[#ff9900]' },
      ]
    }
  ];

  const skillDomains = skills && skills.length > 0 ? skills : fallbackSkillDomains;

  return (
    <section 
      id="skills" 
      className="py-24 relative overflow-hidden px-4 max-w-6xl mx-auto"
    >
      {/* Background glow overlay */}
      <div className="absolute w-[500px] h-[500px] bg-primary/5 rounded-full filter blur-[120px] right-0 bottom-20 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2 select-none">
        <span className="badge-cyber font-bold">TECH CAPABILITIES</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          Skills <span className="bg-gradient-to-r from-primary to-glow bg-clip-text text-transparent">Matrix</span>
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      {/* Domain Groups Grid */}
      <div className="space-y-12">
        {skillDomains.map((domain, dIdx) => (
          <div 
            key={dIdx} 
            className="glass-card p-6 md:p-8 border-white/5 space-y-6"
          >
            {/* Domain Info */}
            <div className="space-y-1 select-none">
              <h3 className="font-orbitron font-bold text-sm tracking-widest text-glow text-white uppercase">
                {domain.title}
              </h3>
              <p className="text-[10px] text-gray-500 font-mono">{domain.description.toUpperCase()}</p>
            </div>

            {/* Skills Symbols Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {domain.skills.map((skill, sIdx) => {
                const IconComponent = SkillIcons[skill.id] || SkillIcons.aiml;
                return (
                  <div 
                    key={sIdx}
                    className={`flex flex-col items-center justify-center p-5 bg-black/40 border border-white/5 rounded-xl transition-all duration-300 hover:border-primary/20 hover:bg-black/60 group cursor-default select-none ${skill.glow}`}
                  >
                    <div className="mb-3 transition-transform duration-300 group-hover:scale-110">
                      {IconComponent}
                    </div>
                    <span className="text-[10px] font-orbitron font-bold tracking-widest text-center text-white uppercase">
                      {skill.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

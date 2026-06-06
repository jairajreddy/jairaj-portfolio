import React from 'react';
import { Trophy, ShieldAlert, Sparkles } from 'lucide-react';

export default function Achievements({ achievements, onOpenHud, isAdmin }) {
  const hasAchievements = achievements && achievements.length > 0;

  const defaultAchievements = [
    {
      id: 'default-1',
      title: 'Smart India Hackathon Competitor',
      category: 'Hackathon',
      description: 'Worked on computer vision and visual density pipelines to estimate traffic congestion thresholds for smart cities. Engineered scalable deep learning classification nodes.'
    },
    {
      id: 'default-2',
      title: 'Competitive Coding Milestones',
      category: 'Competition',
      description: 'Achieved solid star ratings on LeetCode and CodeChef. Solved 300+ algorithm challenges across arrays, dynamic programming, and graphs structures.'
    },
    {
      id: 'default-3',
      title: 'Academic Performance Excellence',
      category: 'Award',
      description: 'Maintained consistent academic scoring sheets in computer science tracks. Ranked within top percentage of B.Tech CSE cohort.'
    }
  ];

  const currentList = hasAchievements ? achievements : defaultAchievements;
  const showCallout = isAdmin;

  return (
    <section id="achievements" className="py-24 relative overflow-hidden px-4 max-w-5xl mx-auto">
      {/* Background glow highlights */}
      <div className="absolute w-[400px] h-[400px] bg-primary/5 rounded-full filter blur-[120px] left-10 top-10 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2">
        <span className="badge-cyber">ACCOLADES</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          Achievements
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Achievements Grid */}
        <div className={showCallout ? "md:col-span-8 space-y-4" : "md:col-span-12 space-y-4"}>
          {currentList.map((ach) => (
            <div 
              key={ach.id}
              className="glass-card glass-card-hover p-5 border-white/5 flex gap-4 items-start"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                {ach.category === 'Hackathon' ? (
                  <Sparkles className="w-5 h-5 text-glow animate-pulse" />
                ) : (
                  <Trophy className="w-5 h-5 text-glow" />
                )}
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-orbitron font-bold text-white text-sm tracking-wide">{ach.title}</h3>
                  <span className="badge-cyber text-[8px] border-primary/20 py-0 px-1">
                    {ach.category}
                  </span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed font-sans">{ach.description}</p>
                {ach.proof && isAdmin && (
                  <span className="inline-block text-[9px] font-mono text-green-400 mt-1">✓ DOCUMENTAL PROOF VERIFIED</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Status Callout Panel (Only visible to Admin) */}
        {showCallout && (
          <div className="md:col-span-4 space-y-4">
            <div className="glass-card p-6 border-white/5 text-center flex flex-col items-center justify-center min-h-[220px]">
              <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary/30" />
              <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-primary/30" />

              {!hasAchievements ? (
                <div className="space-y-4 w-full">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto animate-float-slow">
                    <ShieldAlert className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-orbitron font-bold text-white uppercase tracking-wider">Verification Pending</h4>
                    <p className="text-[10px] font-mono text-gray-500 mt-1">UNVERIFIED DATA LOG DETECTED</p>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal max-w-[220px] mx-auto font-sans">
                    Please upload supporting documents (certificates, rankings, letters) to verify achievements.
                  </p>
                  <button
                    onClick={() => onOpenHud('achievements')}
                    className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-[9px] font-orbitron tracking-widest text-amber-300 uppercase rounded-lg transition-all"
                  >
                    Upload Certificates
                  </button>
                </div>
              ) : (
                <div className="space-y-4 w-full">
                  <div className="w-12 h-12 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-400 mx-auto animate-float-slow">
                    <Trophy className="w-6 h-6 text-glow" />
                  </div>
                  <div>
                    <h4 className="text-xs font-orbitron font-bold text-white uppercase tracking-wider">Credentials Synced</h4>
                    <p className="text-[10px] font-mono text-green-400 mt-1">STATUS: VERIFIED_NODES_OK</p>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal max-w-[200px] mx-auto font-sans">
                    Successfully imported verified achievements profiles. You can add more references via deck.
                  </p>
                  <button
                    onClick={() => onOpenHud('achievements')}
                    className="px-4 py-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-[9px] font-orbitron tracking-widest text-white uppercase rounded-lg transition-all text-glow"
                  >
                    Log Achievement
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

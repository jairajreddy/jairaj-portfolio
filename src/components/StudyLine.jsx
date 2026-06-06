import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';

export default function StudyLine({ onOpenHud, isAdmin }) {
  const [expandedNode, setExpandedNode] = useState('btech'); // expand B.Tech by default

  const studyData = [
    {
      id: 'btech',
      period: '2023 - 2027',
      degree: 'Bachelor of Technology in Computer Science and Engineering',
      specialization: 'AI Systems for Visual Intelligence',
      institute: 'KL University, Vijayawada',
      details: [
        'Advanced visual intelligence: Building custom CNNs and YOLO-based models.',
        'Data structures & algorithms: Solved 300+ challenges on online platforms.',
        'Full-stack databases: Coded normalized schemas in PostgreSQL and MongoDB.'
      ]
    },
    {
      id: 'intermediate',
      period: '2021 - 2023',
      degree: 'Board of Intermediate Education (High School)',
      specialization: 'MPC  (Mathematics, Physics, Chemistry)',
      institute: 'Aditya Junior College, Kakinada',
      details: [
        'Acquired robust mathematical foundations in Calculus, Linear Algebra, and Probability.',
        'Strong programming basics introduced via foundational computing theory courses.'
      ]
    },
    {
      id: 'ssc',
      period: '2020 - 2021',
      degree: 'Board of Secondary Education (10th Class)',
      specialization: 'Secondary Education',
      institute: 'Ravindra Bharathi School, Kakinada',
      details: [
        'Foundational curriculum with emphasis on Mathematics, Science, and Social Studies.',
        'Built strong analytical foundations for advanced high school MPC STEM coursework.'
      ]
    }
  ];

  return (
    <section id="education" className="py-24 relative overflow-hidden px-4 max-w-5xl mx-auto">
      {/* Background glow highlights */}
      <div className="absolute w-[450px] h-[450px] bg-primary/5 rounded-full filter blur-[120px] left-10 bottom-20 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2">
        <span className="badge-cyber font-bold">ACADEMIC PATHWAY</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          Study <span className="bg-gradient-to-r from-primary to-glow bg-clip-text text-transparent">Line</span>
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      <div className="w-full">
        {/* Glowing Academic Timeline */}
        <div className="relative border-l border-primary/20 ml-4 md:ml-24 space-y-12 pl-6">
          <div className="absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-primary via-glow to-transparent shadow-[0_0_8px_#A855F7] pointer-events-none" />

          {studyData.map((node) => {
            const isNodeExpanded = expandedNode === node.id;
            return (
              <div key={node.id} className="relative group pl-2 animate-fade-in">
                {/* Desktop Period Indicator */}
                <div className="absolute left-[-115px] top-1.5 hidden md:flex items-center gap-1 font-orbitron font-bold text-sm text-glow text-primary transition-all group-hover:scale-105 select-none">
                  <Calendar className="w-4 h-4" />
                  <span>{node.period.split(' ')[0]}</span>
                </div>

                {/* Glowing Node Orb */}
                <div 
                  onClick={() => setExpandedNode(isNodeExpanded ? null : node.id)}
                  className={`absolute left-[-31px] top-1.5 w-3.5 h-3.5 rounded-full border border-primary bg-background shadow-[0_0_8px_#A855F7] group-hover:scale-150 transition-all cursor-pointer z-10 ${
                    isNodeExpanded ? 'bg-glow scale-125' : ''
                  }`}
                />

                {/* Academic Card */}
                <div 
                  className={`glass-card border-white/5 p-6 transition-all duration-300 ${
                    isNodeExpanded ? 'border-primary/30 shadow-neon-purple bg-black/60' : 'glass-card-hover'
                  }`}
                >
                  {/* Mobile Period Tag */}
                  <div className="inline-flex md:hidden items-center gap-1 text-[10px] font-orbitron text-primary text-glow font-bold mb-2 uppercase">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{node.period}</span>
                  </div>

                  <div 
                    onClick={() => setExpandedNode(isNodeExpanded ? null : node.id)}
                    className="flex justify-between items-start cursor-pointer select-none"
                  >
                    <div>
                      <h3 className="text-lg md:text-xl font-bold font-orbitron text-white leading-tight">{node.degree}</h3>
                      <p className="text-xs font-orbitron font-semibold text-primary text-glow mt-1 uppercase">{node.specialization}</p>
                      <p className="text-xs font-mono text-gray-500 font-semibold mt-0.5">{node.institute}</p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-primary/50 text-gray-400 group-hover:text-white transition-all shrink-0 ml-2">
                      {isNodeExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>

                  {/* Expanded Academic Details */}
                  {isNodeExpanded && (
                    <div className="mt-5 pt-4 border-t border-white/5 space-y-4 animate-fade-in">
                      <div className="flex items-center gap-1.5 font-orbitron text-[10px] text-glow text-primary font-bold uppercase tracking-widest">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Core Learnings</span>
                      </div>
                      
                      <ul className="space-y-2">
                        {node.details.map((detail, dIdx) => (
                          <li key={dIdx} className="text-xs text-gray-400 flex items-start gap-2 leading-relaxed">
                            <span className="text-primary mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-primary" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

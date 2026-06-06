import React, { useState } from 'react';
import { GraduationCap, Calendar, Award, AlertTriangle, Check } from 'lucide-react';

export default function Education({ cgpa, onUpdateCgpa, onOpenHud }) {
  const [localCgpa, setLocalCgpa] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const academicData = [
    {
      degree: 'B.Tech - Computer Science and Engineering',
      specialization: 'AI Systems for Visual Intelligence',
      institute: 'Engineering Institution',
      period: '2022 - 2026',
      details: [
        'Advanced courses in Deep Learning, Convolutional Neural Networks, and Image Analytics.',
        'Core engineering concepts: Object-Oriented Programming (Java/Python), Database Normalization (MySQL/Postgre), and Operating Systems.',
        'Actively researching computer vision solutions for real-time traffic flow and security checkpoints.'
      ]
    },
    {
      degree: 'Senior Secondary Education (XII)',
      specialization: 'MPC (Mathematics, Physics, Chemistry)',
      institute: 'Intermediate College',
      period: '2020 - 2022',
      details: [
        'Acquired robust mathematical foundations in Calculus, Linear Algebra, and Probability.',
        'Strong programming basics introduced via foundational computing theory courses.'
      ]
    }
  ];

  const handleCgpaSubmit = (e) => {
    e.preventDefault();
    if (!localCgpa || isNaN(localCgpa) || localCgpa < 0 || localCgpa > 10) {
      alert('Please enter a valid CGPA between 0.0 and 10.0');
      return;
    }
    onUpdateCgpa(localCgpa);
    setIsEditing(false);
  };

  return (
    <section id="education" className="py-24 relative overflow-hidden px-4 max-w-5xl mx-auto">
      {/* Background glow highlights */}
      <div className="absolute w-[350px] h-[350px] bg-secondary/5 rounded-full filter blur-[100px] right-10 bottom-10 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2">
        <span className="badge-cyber">ACADEMICS</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          Education <span className="bg-gradient-to-r from-primary to-glow bg-clip-text text-transparent">Journey</span>
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Academic Journey Timeline */}
        <div className="lg:col-span-8 space-y-8 relative border-l border-white/10 pl-6 ml-4">
          <div className="absolute inset-y-0 left-0 w-[1px] bg-gradient-to-b from-primary/40 to-transparent" />

          {academicData.map((node, idx) => (
            <div key={idx} className="relative space-y-2">
              {/* Timeline dot */}
              <div className="absolute left-[-29px] top-1.5 w-2.5 h-2.5 rounded-full bg-background border border-primary/60 shadow-[0_0_6px_#A855F7]" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <h3 className="text-lg font-bold font-orbitron text-white leading-tight">{node.degree}</h3>
                <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1 shrink-0">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  {node.period}
                </span>
              </div>
              
              <p className="text-xs font-orbitron font-semibold text-primary text-glow uppercase">{node.specialization}</p>
              <p className="text-xs font-mono text-gray-400 font-semibold">{node.institute}</p>
              
              <ul className="space-y-2 pt-2">
                {node.details.map((detail, dIdx) => (
                  <li key={dIdx} className="text-xs text-gray-400 flex items-start gap-2 leading-relaxed">
                    <span className="text-primary mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-primary/40" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CGPA Display / Interactive Input */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 border-white/5 relative overflow-hidden flex flex-col items-center justify-center text-center min-h-[220px]">
            <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary/30" />
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-primary/30" />

            <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4">
              <GraduationCap className="w-6 h-6 text-glow" />
            </div>

            {cgpa ? (
              /* CGPA Display Mode */
              <div className="space-y-3">
                <span className="text-[10px] font-orbitron font-bold text-gray-400 uppercase tracking-widest block">Cumulative GPA</span>
                
                <div className="inline-flex items-end justify-center gap-1 bg-primary/5 border border-primary/20 rounded-2xl px-6 py-4 relative group">
                  <span className="text-4xl font-extrabold font-orbitron text-white text-glow">
                    {cgpa}
                  </span>
                  <span className="text-xs font-mono text-gray-500 mb-1">/10.0</span>
                </div>

                <button 
                  onClick={() => {
                    setLocalCgpa(cgpa);
                    setIsEditing(true);
                  }}
                  className="text-[9px] font-mono text-gray-500 hover:text-primary transition-all block mx-auto underline mt-2"
                >
                  RE-CALIBRATE ENTRY
                </button>
              </div>
            ) : isEditing ? (
              /* CGPA Direct Inline Editing Form */
              <form onSubmit={handleCgpaSubmit} className="space-y-4 w-full">
                <span className="text-[10px] font-orbitron font-bold text-white uppercase tracking-wider block">Input CGPA Value</span>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    max="10"
                    placeholder="e.g. 9.15"
                    required
                    value={localCgpa}
                    onChange={(e) => setLocalCgpa(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:border-primary/50 focus:outline-none font-mono text-center"
                  />
                  <button 
                    type="submit" 
                    className="p-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-all"
                    title="Confirm CGPA"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
                <button 
                  type="button" 
                  onClick={() => setIsEditing(false)}
                  className="text-[9px] font-mono text-gray-500 hover:text-gray-300 block mx-auto uppercase"
                >
                  Cancel
                </button>
              </form>
            ) : (
              /* CGPA Missing Mode (Asks User) */
              <div className="space-y-4 w-full">
                <div className="flex items-center gap-1.5 text-amber-500 text-[10px] font-mono justify-center">
                  <AlertTriangle className="w-4.5 h-4.5 animate-pulse shrink-0" />
                  <span className="font-semibold uppercase">CGPA DATA ABSENT</span>
                </div>
                
                <p className="text-xs text-gray-500 leading-normal max-w-[200px] mx-auto font-sans">
                  Please enter your B.Tech CGPA to display it professionally on your academic profile.
                </p>

                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-[9px] font-orbitron tracking-widest text-amber-300 uppercase rounded-lg transition-all"
                >
                  Enter CGPA
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

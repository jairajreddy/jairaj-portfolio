import React, { useState, useEffect } from 'react';
import { X, Download, Terminal, Award, Briefcase, GraduationCap, Mail, Calendar, Eye, FileText } from 'lucide-react';

export default function ResumeViewer({ isOpen, onClose, portfolioData }) {
  if (!isOpen) return null;

  const { profile, projects, certificates, achievements, socials } = portfolioData;

  const hasExtractedText = profile.resume && 
    profile.resume.extractedText && 
    !profile.resume.extractedText.includes("No text extracted") && 
    !profile.resume.extractedText.includes("Reading from external link");

  const [activeTab, setActiveTab] = useState(hasExtractedText ? 'dossier' : 'interactive');

  // Sync tab view when resume file is dynamically uploaded
  useEffect(() => {
    if (hasExtractedText) {
      setActiveTab('dossier');
    } else {
      setActiveTab('interactive');
    }
  }, [hasExtractedText]);

  const handleDownload = () => {
    if (profile.resume && profile.resume.url) {
      const url = profile.resume.url;
      const isExternalLink = url.startsWith('http') && 
        (url.includes('drive.google.com') || 
         url.includes('docs.google.com') || 
         url.includes('dropbox.com') || 
         url.includes('onedrive.live.com') ||
         url.includes('sharepoint.com'));

      if (isExternalLink) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const link = document.createElement('a');
        link.href = url;
        link.download = profile.resume.name || 'Jairaj_Reddy_Resume.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
    } else {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto no-scrollbar print:p-0 print:bg-white print:absolute print:inset-0">
      <div className="w-full max-w-4xl bg-[#09090c]/90 border border-primary/20 rounded-2xl shadow-neon-purple flex flex-col max-h-[90vh] overflow-hidden print:border-none print:shadow-none print:max-h-none print:bg-white print:text-black">
        {/* Modal Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between bg-black/40 print:hidden select-none">
          <div className="flex items-center gap-2 font-orbitron">
            <Terminal className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-xs text-white uppercase tracking-widest font-bold">
              Document Viewer: {activeTab === 'dossier' ? 'Resume_Dossier_Raw' : 'Resume_Dossier_Structured'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-primary/20 hover:bg-primary/30 border border-primary/50 text-white font-orbitron tracking-widest text-[10px] uppercase rounded-xl transition-all flex items-center gap-1.5 hover:shadow-neon-purple"
            >
              <Download className="w-3.5 h-3.5" />
              {profile.resume ? 'Download PDF' : 'Save PDF / Print'}
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:border-primary/50 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dual View Toggle Tabs */}
        {hasExtractedText && (
          <div className="flex bg-black/50 border-b border-white/5 font-orbitron select-none print:hidden shrink-0">
            <button
              onClick={() => setActiveTab('dossier')}
              className={`flex-1 py-3 text-center text-[10px] tracking-widest uppercase transition-all border-b-2 flex items-center justify-center gap-1.5 ${activeTab === 'dossier'
                ? 'border-primary text-glow text-white bg-primary/5 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Decrypted Dossier (Uploaded Text)
            </button>
            <button
              onClick={() => setActiveTab('interactive')}
              className={`flex-1 py-3 text-center text-[10px] tracking-widest uppercase transition-all border-b-2 flex items-center justify-center gap-1.5 ${activeTab === 'interactive'
                ? 'border-primary text-glow text-white bg-primary/5 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Interactive Portfolio Resume
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 print:overflow-visible print:p-6 bg-grid-cyber print:bg-none print:text-black">

          {activeTab === 'dossier' && hasExtractedText ? (
            /* Dossier Plain Text View Mode */
            <div className="space-y-6 animate-fade-in font-mono print:text-black">
              {/* Status Header */}
              <div className="p-4 bg-primary/10 border border-primary/30 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px] text-primary text-glow select-none print:hidden font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_#A855F7]" />
                  <span className="font-orbitron font-bold uppercase tracking-wider">
                    DECRYPTED DOSSIER TRANSMISSION // SYSTEM_LOG_STATUS_OK
                  </span>
                </div>
                <div>
                  SOURCE: {profile.resume.name} | {profile.resume.size}
                </div>
              </div>

              {/* Dossier Terminal Wrapper */}
              <div className="relative bg-black/80 border border-primary/20 rounded-2xl p-6 font-mono text-xs leading-relaxed overflow-x-auto shadow-inner select-text print:bg-white print:border-none print:p-0 print:text-black">
                {/* Cyber Matrix scanner line overlay */}
                <div className="absolute inset-0 bg-scanline pointer-events-none opacity-20 rounded-2xl print:hidden" />

                <div className="flex flex-col gap-0.5 whitespace-pre-wrap text-gray-300 print:text-black">
                  {profile.resume.extractedText.split('\n').map((line, idx) => (
                    <div
                      key={idx}
                      className="flex gap-4 hover:bg-white/5 px-2 py-0.5 rounded transition-all print:hover:bg-transparent print:px-0"
                    >
                      <span className="text-[10px] text-primary/40 select-none text-right w-6 shrink-0 font-mono print:hidden">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="flex-1 select-text selection:bg-primary/30 break-words">
                        {line || ' '}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Interactive Structured Resume View Mode */
            <div className="space-y-8 animate-fade-in print:text-black print:space-y-6">
              {/* Header block */}
              <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row justify-between items-start gap-4 print:border-black print:pb-4">
                <div className="space-y-1">
                  <h1 className="text-3xl font-black font-orbitron text-white tracking-wider print:text-black uppercase">
                    {profile.name || "Jairaj Reddy"}
                  </h1>
                  <p className="text-xs font-orbitron font-semibold text-primary uppercase print:text-indigo-600">
                    {profile.role || "AI Engineer | Full Stack Developer | ML Enthusiast"}
                  </p>
                </div>

                {/* Contact details */}
                <div className="text-xs font-mono text-gray-400 space-y-1 md:text-right print:text-black print:space-y-0.5">
                  {profile.email && <p>EMAIL: {profile.email.toLowerCase()}</p>}
                  {socials.github && <p>GITHUB: {socials.github.replace('https://', '')}</p>}
                  {socials.linkedin && <p>LINKEDIN: {socials.linkedin.replace('https://', '')}</p>}
                  {profile.cgpa && <p>B.TECH CGPA: {profile.cgpa} / 10.0</p>}
                </div>
              </div>

              {/* About/Summary */}
              <div className="space-y-2">
                <h2 className="text-xs font-orbitron tracking-widest text-primary uppercase font-bold print:text-indigo-600 print:border-b print:border-indigo-600 print:pb-1">
                  Professional Objective
                </h2>
                <p className="text-xs text-gray-400 leading-relaxed font-sans print:text-black text-justify">
                  {profile.bio || "B.Tech Computer Science and Engineering student specializing in AI Systems for Visual Intelligence. Passionate about designing robust deep learning architectures, building production-grade full-stack web applications, and resolving complex algorithmic problems."}
                </p>
              </div>

              {/* Grid Layout for Skills, Academics, Projects */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 print:grid-cols-12 print:gap-4">

                {/* Left Column: Academics & Skills */}
                <div className="md:col-span-4 space-y-6 print:col-span-4 print:space-y-4">

                  {/* Academics */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-orbitron tracking-widest text-primary uppercase font-bold print:text-indigo-600">
                      Education
                    </h3>
                    <div className="space-y-3 font-sans text-xs">
                      <div className="space-y-1">
                        <p className="font-bold text-white print:text-black">B.Tech in CSE</p>
                        <p className="text-[10px] text-primary print:text-indigo-600">KL University, Vijayawada</p>
                        <p className="text-[10px] text-gray-500">2023 - 2027</p>
                        <p className="text-[10px] text-gray-400">AI Systems for Visual Intelligence</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-white print:text-black">Board of Intermediate Education</p>
                        <p className="text-[10px] text-primary print:text-indigo-600">Aditya Junior College, Kakinada</p>
                        <p className="text-[10px] text-gray-500">2021 - 2023</p>
                        <p className="text-[10px] text-gray-400 font-mono">MPC (Maths , Physics , Chemistry)</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold text-white print:text-black">Board of Secondary Education (10th Class)</p>
                        <p className="text-[10px] text-primary print:text-indigo-600">Ravindra Bharathi School, Kakinada</p>
                        <p className="text-[10px] text-gray-500">2020 - 2021</p>
                      </div>
                    </div>
                  </div>

                  {/* Technologies */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-orbitron tracking-widest text-primary uppercase font-bold print:text-indigo-600">
                      Core Skills
                    </h3>
                    <div className="flex flex-wrap gap-1.5 print:text-black">
                      {[
                        'C', 'Java', 'Python', 'SQL',
                        'React.js', 'Node.js', 'Express.js', 'Spring Boot',
                        'MySQL', 'PostgreSQL', 'MongoDB',
                        'AWS', 'Git', 'GitHub', 'CI/CD'
                      ].map((tech) => (
                        <span
                          key={tech}
                          className="text-[9px] font-mono bg-white/5 border border-white/5 text-gray-300 px-2 py-0.5 rounded print:bg-gray-100 print:text-black print:border-none"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Right Column: Experience/Projects */}
                <div className="md:col-span-8 space-y-6 print:col-span-8 print:space-y-4">
                  <h3 className="text-xs font-orbitron tracking-widest text-primary uppercase font-bold print:text-indigo-600">
                    Key Projects & Contributions
                  </h3>

                  <div className="space-y-4 print:text-black print:space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id} className="space-y-1">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-white font-orbitron print:text-black uppercase">
                            {proj.title}
                          </h4>
                          {proj.github && (
                            <span className="text-[9px] font-mono text-gray-500 print:hidden truncate max-w-[150px]">
                              {proj.github.replace('https://', '')}
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] text-primary/80 font-mono uppercase tracking-wider print:text-indigo-500">
                          Tech: {proj.tech.join(', ')}
                        </p>
                        <p className="text-[11px] text-gray-400 leading-relaxed font-sans print:text-black text-justify">
                          {proj.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Achievements & Activities */}
              {achievements && achievements.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-white/5 print:border-black print:pt-3">
                  <h3 className="text-xs font-orbitron tracking-widest text-primary uppercase font-bold print:text-indigo-600">
                    Leadership & Activities
                  </h3>
                  <div className="space-y-3 print:text-black font-sans text-xs">
                    {achievements.map((ach) => (
                      <div key={ach.id} className="space-y-0.5">
                        <p className="font-bold text-white print:text-black">{ach.title}</p>
                        <p className="text-gray-400 leading-relaxed print:text-black">{ach.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

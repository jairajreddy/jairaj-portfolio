import React, { useState } from 'react';
import { Award, UploadCloud, Trash2, ShieldCheck, ExternalLink, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { uploadFileToStorage } from '../utils/fileUploader';

export default function Certifications({ certificates, onUpdateCertificates, onOpenHud, isAdmin }) {
  const [dragActive, setDragActive] = useState(false);
  const [activeCert, setActiveCert] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleFiles = async (files) => {
    if (!isAdmin) return;
    
    const { compressImage } = await import('../utils/imageCompressor');
    const newCerts = [];

    for (const file of Array.from(files)) {
      if (!file.type.match('image/.*') && file.type !== 'application/pdf') {
        alert('Unsupported registry target. Please upload PDF, PNG, or JPEG files.');
        continue;
      }

      try {
        let fileDataToUpload = file;
        const isImage = file.type.startsWith('image/');

        if (isImage) {
          try {
            const compressedBase64 = await compressImage(file);
            if (compressedBase64) {
              fileDataToUpload = compressedBase64;
            }
          } catch (err) {
            console.error("Compression failed, uploading raw image:", err);
          }
        }

        // Upload to Firebase Storage (falls back to base64 if offline/not configured)
        const finalUrl = await uploadFileToStorage(fileDataToUpload, 'certificates', file.name);

        const newCert = {
          id: Date.now() + Math.random(),
          title: file.name.split('.')[0].replace(/[-_]/g, ' '),
          org: 'Verified Document Upload',
          date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          link: '#',
          file: finalUrl,
          fileName: file.name
        };

        newCerts.push(newCert);

        confetti({
          particleCount: 50,
          spread: 80,
          colors: ['#A855F7', '#C084FC']
        });
      } catch (err) {
        console.error("Failed to process file:", file.name, err);
      }
    }

    if (newCerts.length > 0) {
      onUpdateCertificates([...certificates, ...newCerts]);
    }
  };

  const removeCertificate = (id) => {
    if (!isAdmin) return;
    const updated = certificates.filter(c => c.id !== id);
    onUpdateCertificates(updated);
  };

  return (
    <section id="certifications" className="py-24 relative overflow-hidden px-4 max-w-6xl mx-auto">
      {/* Background glow highlights */}
      <div className="absolute w-[400px] h-[400px] bg-primary/5 rounded-full filter blur-[100px] right-20 top-20 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2">
        <span className="badge-cyber">VALIDATION</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          Certifications
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      {certificates.length === 0 ? (
        /* Empty drag & drop state (Only shows if admin is logged in) */
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`glass-card border-dashed p-12 text-center flex flex-col items-center justify-center min-h-[300px] transition-all relative overflow-hidden ${
            dragActive 
              ? 'border-primary/60 bg-primary/5 shadow-neon-purple' 
              : 'border-white/10 hover:border-primary/30 hover:bg-white/2'
          }`}
        >
          {dragActive && (
            <div className="absolute inset-x-0 top-0 h-0.5 bg-glow shadow-[0_0_10px_#C084FC] animate-bounce" />
          )}

          <div className="w-16 h-16 rounded-full bg-primary/5 border border-primary/20 flex items-center justify-center text-primary mb-4 animate-float-slow">
            <UploadCloud className="w-8 h-8 text-glow animate-pulse" />
          </div>

          <h3 className="font-orbitron font-bold text-white text-base tracking-widest uppercase mb-1">
            Upload your certifications here
          </h3>
          <p className="text-xs text-gray-500 font-mono max-w-md leading-relaxed mb-6">
            DRAG AND DROP OR CLICK TO LOAD DIGITAL CREDENTIALS.<br />
            SUPPORTED CHANNELS: PDF, PNG, JPEG
          </p>

          <label className="cursor-pointer px-6 py-2.5 bg-gradient-to-r from-primary to-secondary text-white font-orbitron tracking-widest text-xs uppercase rounded-xl transition-all shadow-neon-purple hover:shadow-neon-glow hover:scale-105 active:scale-95">
            Select Documents
            <input 
              type="file" 
              multiple 
              accept=".pdf,image/png,image/jpeg,image/jpg" 
              onChange={handleChange} 
              className="hidden" 
            />
          </label>
        </div>
      ) : (
        /* Grid of Uploaded Certificates */
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs font-mono text-gray-400">
              REGISTRY NODE: <span className="text-primary text-glow font-bold">{certificates.length} NODES LOGGED</span>
            </p>
            {isAdmin && (
              <label className="cursor-pointer px-4 py-2 border border-primary/40 bg-primary/10 hover:bg-primary/20 text-white font-orbitron tracking-widest text-[10px] uppercase rounded-lg transition-all text-glow">
                Add More Certificates
                <input 
                  type="file" 
                  multiple 
                  accept=".pdf,image/png,image/jpeg,image/jpg" 
                  onChange={handleChange} 
                  className="hidden" 
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((cert) => (
              <div 
                key={cert.id}
                onClick={() => {
                  if (cert.file) {
                    const isExternalFile = cert.file.startsWith('http') && 
                      (cert.file.includes('drive.google.com') || 
                       cert.file.includes('docs.google.com') || 
                       cert.file.includes('dropbox.com') || 
                       cert.file.includes('onedrive.live.com') ||
                       cert.file.includes('sharepoint.com'));

                    if (isExternalFile) {
                      window.open(cert.file, '_blank', 'noopener,noreferrer');
                    } else {
                      setActiveCert(cert);
                    }
                  } else if (cert.link && cert.link !== '#') {
                    window.open(cert.link, '_blank', 'noopener,noreferrer');
                  }
                }}
                className="glass-card glass-card-hover p-6 border-white/5 flex flex-col justify-between h-48 relative group cursor-pointer"
              >
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary/30" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-primary/30" />

                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                      <Award className="w-5 h-5 text-glow" />
                    </div>
                    
                    {isAdmin && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          removeCertificate(cert.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 hover:text-red-300"
                        title="Remove Certificate"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <h3 className="font-orbitron font-bold text-white text-sm tracking-wide truncate" title={cert.title}>
                      {cert.title}
                    </h3>
                    <p className="text-xs font-mono text-gray-500 font-semibold truncate mt-0.5">{cert.org}</p>
                  </div>
                </div>

                <div className="flex justify-end items-center mt-4 pt-3 border-t border-white/5">

                  {cert.file ? (
                    <button
                      className="text-[9px] font-orbitron tracking-widest text-glow text-primary hover:text-white transition-colors uppercase flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      View Certificate
                    </button>
                  ) : (
                    <a
                      href={cert.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[9px] font-orbitron tracking-widest text-glow text-primary hover:text-white transition-colors uppercase flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Verify Link
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* On-Screen Certificate Preview Modal */}
      {activeCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in select-none">
          <div className="w-full max-w-4xl bg-[#09090c]/90 border border-primary/20 rounded-2xl shadow-neon-purple flex flex-col max-h-[85vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/40 font-orbitron shrink-0">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-primary animate-pulse shadow-[0_0_8px_#A855F7]" />
                <span className="text-xs text-white uppercase tracking-widest font-bold truncate max-w-[50vw]">
                  {activeCert.title}
                </span>
              </div>
              <button
                onClick={() => setActiveCert(null)}
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 hover:border-primary/50 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="flex-1 p-6 overflow-y-auto flex items-center justify-center bg-grid-cyber">
              {activeCert.file.startsWith('data:application/pdf') || activeCert.fileName?.endsWith('.pdf') ? (
                <iframe 
                  src={activeCert.file} 
                  className="w-full h-[60vh] rounded-lg border border-white/10" 
                  title={activeCert.title}
                />
              ) : (
                <img 
                  src={activeCert.file} 
                  alt={activeCert.title} 
                  className="max-h-[60vh] max-w-full rounded-lg object-contain border border-white/10 shadow-lg"
                />
              )}
            </div>
            
            {/* Modal Footer */}
            <div className="p-4 border-t border-white/5 bg-black/45 flex flex-col sm:flex-row items-center justify-between font-mono text-[10px] text-gray-500 gap-2 shrink-0">
              <div>ISSUED BY: {activeCert.org}</div>
              {activeCert.link && activeCert.link !== '#' && (
                <a
                  href={activeCert.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-white transition-colors flex items-center gap-1 uppercase"
                >
                  <ExternalLink className="w-3 h-3" />
                  Verify Origin
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

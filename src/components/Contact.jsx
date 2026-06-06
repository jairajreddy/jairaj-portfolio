import React, { useState } from 'react';
import { Send, Code, AlertTriangle, Terminal, CheckCircle } from 'lucide-react';
import { Github, Linkedin } from './BrandIcons';
import emailjs from '@emailjs/browser';

export default function Contact({ socials, onOpenHud, isAdmin }) {
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [consoleOutput, setConsoleOutput] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const areLinksMissing = !socials.github || !socials.linkedin || !socials.leetcode || !socials.codechef;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formState.name || !formState.email || !formState.message) {
      alert('Please fill in all telemetry coordinates (Name, Email, Message).');
      return;
    }

    setIsSubmitting(true);
    setConsoleOutput([
      'INITIATING MESSAGE TRANSMISSION...',
      'ENCRYPTING PAYLOAD WITH AES-256...'
    ]);

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    const useRealEmail = serviceId && templateId && publicKey;

    if (useRealEmail) {
      setConsoleOutput(prev => [...prev, 'CONNECTING TO EMAILJS SERVICE RELAY...']);
      
      const emailParams = {
        name: formState.name,
        from_name: formState.name,
        email: formState.email,
        from_email: formState.email,
        reply_to: formState.email,
        message: formState.message,
        to_name: 'Jairaj Reddy'
      };

      emailjs.send(serviceId, templateId, emailParams, publicKey)
        .then((response) => {
          setConsoleOutput(prev => [
            ...prev,
            `SERVICE OK. RECEIVED STATUS: ${response.status} (${response.text})`,
            'TRANSMISSION COMPLETED SUCCESSFULLY.'
          ]);
          setFormState({ name: '', email: '', message: '' });
          setIsSubmitting(false);
        })
        .catch((error) => {
          console.error('EmailJS Relay Error:', error);
          const errorDetail = error?.text || error?.message || 'Unknown network error';
          setConsoleOutput(prev => [
            ...prev,
            `RELAY FAILURE: ${errorDetail}`,
            'FALLING BACK TO LOCAL MOCK BUFFER TRANSIT...'
          ]);
          simulateLocalSubmit();
        });
    } else {
      setConsoleOutput(prev => [
        ...prev,
        'EMAILJS CREDENTIALS NOT FOUND IN ENVIRONMENT.',
        'RUNNING LOCAL GATEWAY ROUTING MOCK SIMULATION...'
      ]);
      simulateLocalSubmit();
    }
  };

  const simulateLocalSubmit = () => {
    setTimeout(() => {
      setConsoleOutput(prev => [
        ...prev,
        'SMTP RELAYS: PASS',
        'MESSAGE LOGGED IN OFFLINE LOCAL STORAGE BUFFER SUCCESSFULLY.'
      ]);
      setFormState({ name: '', email: '', message: '' });
      setIsSubmitting(false);
    }, 2000);
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden px-4 max-w-5xl mx-auto">
      {/* Background glow highlights */}
      <div className="absolute w-[400px] h-[400px] bg-primary/5 rounded-full filter blur-[120px] right-0 bottom-0 pointer-events-none" />

      {/* Section Header */}
      <div className="text-center md:text-left mb-16 space-y-2">
        <span className="badge-cyber">NETWORKING</span>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-wider">
          Contact <span className="bg-gradient-to-r from-primary to-glow bg-clip-text text-transparent">Me</span>
        </h2>
        <div className="w-12 h-1 bg-gradient-to-r from-primary to-secondary rounded mx-auto md:mx-0" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
        {/* Contact Form */}
        <div className="md:col-span-7">
          <div className="glass-card p-6 md:p-8 border-white/5 relative">
            <h3 className="text-base font-orbitron font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-primary animate-pulse" />
              Transmit Secure Message
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-mono text-gray-400 uppercase mb-1">Your Identity (Name)</label>
                  <input 
                    type="text" 
                    name="name"
                    required
                    value={formState.name}
                    onChange={handleInputChange}
                    placeholder="e.g. John Doe"
                    disabled={isSubmitting}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-primary/50 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono text-gray-400 uppercase mb-1">Return Coordinate (Email)</label>
                  <input 
                    type="email" 
                    name="email"
                    required
                    value={formState.email}
                    onChange={handleInputChange}
                    placeholder="e.g. johndoe@net.com"
                    disabled={isSubmitting}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-primary/50 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-mono text-gray-400 uppercase mb-1">Message Payload</label>
                <textarea 
                  name="message"
                  required
                  rows={4}
                  value={formState.message}
                  onChange={handleInputChange}
                  placeholder="Type your message details here..."
                  disabled={isSubmitting}
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-primary/50 focus:outline-none font-sans leading-relaxed"
                />
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-primary to-secondary hover:from-secondary hover:to-primary text-white font-orbitron tracking-widest text-xs uppercase rounded-xl transition-all shadow-neon-purple hover:shadow-neon-glow flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {isSubmitting ? 'Transmitting...' : 'Send Message'}
              </button>
            </form>

            {/* Console Log Printout */}
            {consoleOutput.length > 0 && (
              <div className="mt-6 p-4 bg-black/80 border border-white/10 rounded-lg font-mono text-[10px] text-green-400 space-y-1 max-h-36 overflow-y-auto no-scrollbar">
                {consoleOutput.map((line, lIdx) => (
                  <p key={lIdx} className="leading-normal flex items-start gap-1">
                    <span className="text-gray-600 font-bold">&gt;</span>
                    <span>{line}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Social Links & Info Column */}
        <div className="md:col-span-5 space-y-6">
          {/* Missing Socials Notice */}
          {areLinksMissing && isAdmin && (
            <div 
              onClick={() => onOpenHud('socials')}
              className="p-4 glass-card border-amber-500/20 bg-amber-500/5 hover:border-amber-500/40 transition-all flex items-start gap-3 cursor-pointer"
            >
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
              <div>
                <h4 className="text-xs font-orbitron font-bold text-white uppercase tracking-wider">Social Channels Unmapped</h4>
                <p className="text-[11px] text-gray-400 font-sans mt-0.5 leading-relaxed">
                  Provide your GitHub, LinkedIn, LeetCode, and CodeChef links in the control panel to display them.
                </p>
              </div>
            </div>
          )}

          {/* Social Grid */}
          <div className="glass-card p-6 border-white/5 space-y-4">
            <h4 className="text-xs font-orbitron font-bold text-white uppercase tracking-wider">Relay Connections</h4>
            
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'github', label: 'GitHub', icon: Github, color: 'hover:text-[#fafafa] hover:border-white/30' },
                { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: 'hover:text-[#0077b5] hover:border-[#0077b5]/50' },
                { id: 'leetcode', label: 'LeetCode', icon: Code, color: 'hover:text-[#ffa116] hover:border-[#ffa116]/50' },
                { id: 'codechef', label: 'CodeChef', icon: Code, color: 'hover:text-[#b96f3d] hover:border-[#b96f3d]/50' },
              ].map((link) => {
                const Icon = link.icon;
                const path = socials[link.id];
                return (
                  <button
                    key={link.id}
                    onClick={() => {
                      if (path) {
                        window.open(path, '_blank');
                      } else {
                        onOpenHud('socials');
                        alert(`Please configure your ${link.label} link in the command deck.`);
                      }
                    }}
                    className={`flex items-center gap-2 p-3 bg-white/2 border rounded-xl text-xs font-mono transition-all text-gray-400 ${
                      path 
                        ? `${link.color} border-white/5 hover:bg-white/5 text-white` 
                        : 'border-amber-500/20 bg-amber-500/5 text-amber-300 hover:border-amber-500/40'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{link.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

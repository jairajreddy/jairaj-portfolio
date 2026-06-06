import React, { useState, useEffect } from 'react';
import CustomCursor from './components/CustomCursor';
import ParticleCanvas from './components/ParticleCanvas';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import StudyLine from './components/StudyLine';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';
import HudDashboard from './components/HudDashboard';
import ResumeViewer from './components/ResumeViewer';
import { Terminal, Menu, X, Settings } from 'lucide-react';
import { auth, db, isFirebaseConfigured } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const LOCAL_STORAGE_KEY = 'jairaj_portfolio_data_v1';

const defaultPortfolioData = {
  profile: {
    name: "Jairaj Reddy",
    role: "AI Engineer | Full Stack Developer | ML Enthusiast",
    bio: "Computer Science and Engineering student at KL University specializing in AI Systems for Visual Intelligence. Experienced in building secure full-stack web systems (React, Node, Spring Boot), automating deployment pipelines via AWS CI/CD, and resolving algorithmic structures.",
    resume: null,
    cgpa: "9.57",
  },
  socials: {
    github: "",
    linkedin: "",
    leetcode: "",
    codechef: ""
  },
  projects: [
    {
      id: 1,
      title: "Online Grocery Store",
      description: "Implemented role-based authentication and designed RESTful APIs, improving system security and reducing response time by 30%. Deployed the application on AWS cloud infrastructure and integrated CI/CD pipelines for automated build and deployment workflows.",
      tech: ["React.js", "Node.js", "Express.js", "MySQL", "AWS", "CI/CD"],
      github: "",
      demo: "",
      image: null
    },
    {
      id: 2,
      title: "Online Voting System",
      description: "Designed and developed a secure digital voting platform with authentication and vote validation mechanisms. Architected a normalized relational database schema ensuring data integrity and efficient vote processing. Maintained version control and deployment workflows using GitHub for collaborative development and tracking.",
      tech: ["React.js", "Node.js", "Express.js", "MySQL", "AWS", "CI/CD"],
      github: "",
      demo: "",
      image: null
    },
    {
      id: 3,
      title: "Movie Review System",
      description: "Developed a full-stack MERN application enabling user registration, ticket booking, and review management. Built RESTful APIs using Node.js and Express.js, integrating with MongoDB for efficient user data management and seamless movie updates. Managed source code and deployment workflows using GitHub, ensuring efficient collaboration and version control.",
      tech: ["MongoDB", "Express.js", "React.js", "Node.js"],
      github: "",
      demo: "",
      image: null
    }
  ],
  certificates: [],
  achievements: [
    {
      id: "leadership-1",
      title: "Vice President – RPA Club, KL University",
      category: "Award", // Renders under Achievements
      description: "Led the Robotic Process Automation Club (2024 - Present) by organizing 10+ technical events, workshops, and online sessions. Mentored students and drove technical initiatives, increasing engagement and community participation.",
      proof: null
    }
  ],
  skills: [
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
        { name: 'C', id: 'c', glow: 'shadow-[0_0_15px_#a8b9cc]/40 text-[#a8b9cc]' }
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
        { name: 'Data Analysis', id: 'aiml', glow: 'shadow-[0_0_15px_#7c3aed]/40 text-[#7c3aed]' }
      ]
    },
    {
      title: 'Database Systems',
      description: 'Relational databases schema design, key indexes & document caches.',
      skills: [
        { name: 'MySQL', id: 'mysql', glow: 'shadow-[0_0_15px_#00758f]/40 text-[#00758f]' },
        { name: 'PostgreSQL', id: 'postgresql', glow: 'shadow-[0_0_15px_#336791]/40 text-[#336791]' },
        { name: 'MongoDB', id: 'mongodb', glow: 'shadow-[0_0_15px_#47a248]/40 text-[#47a248]' }
      ]
    },
    {
      title: 'Cloud Infrastructure',
      description: 'Deployments, cloud scale storage, and serverless execution.',
      skills: [
        { name: 'AWS', id: 'aws', glow: 'shadow-[0_0_15px_#ff9900]/40 text-[#ff9900]' }
      ]
    }
  ]
};

export default function App() {
  const [portfolioData, setPortfolioData] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Force pre-populate with user resume if bio is the generic default
        if (!parsed.profile || parsed.profile.name === "Jairaj Reddy" && parsed.profile.cgpa !== "9.56") {
          return defaultPortfolioData;
        }
        return parsed;
      } catch (e) {
        console.error("Failed to restore local storage state", e);
      }
    }
    return defaultPortfolioData;
  });

  const [hudState, setHudState] = useState({ isOpen: false, tab: 'profile' });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  // Sync to local storage for offline support
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(portfolioData));
  }, [portfolioData]);

  // Firebase Real-time Firestore document sync
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    
    console.log("Firebase detected. Initializing database listeners...");
    const unsubscribe = onSnapshot(doc(db, 'portfolio', 'jairaj_reddy'), (docSnap) => {
      if (docSnap.exists()) {
        const cloudData = docSnap.data();
        setPortfolioData({
          ...defaultPortfolioData,
          ...cloudData,
          profile: {
            ...defaultPortfolioData.profile,
            ...(cloudData.profile || {})
          },
          socials: {
            ...defaultPortfolioData.socials,
            ...(cloudData.socials || {})
          },
          projects: cloudData.projects || defaultPortfolioData.projects,
          certificates: cloudData.certificates || defaultPortfolioData.certificates,
          achievements: cloudData.achievements || defaultPortfolioData.achievements,
          skills: cloudData.skills || defaultPortfolioData.skills
        });
        console.log("Real-time cloud database synced successfully.");
      } else {
        console.log("No cloud data node exists. Initiating local defaults.");
      }
    }, (error) => {
      console.error("Firestore synchronizer failure:", error);
    });

    return () => unsubscribe();
  }, []);

  // Monitor Authentication State
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setIsAdminLoggedIn(!!user);
    });
    return () => unsubscribeAuth();
  }, []);

  // Escape key global listener for Command Deck toggle
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setHudState((prev) => ({ ...prev, isOpen: !prev.isOpen }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openHud = (tab = 'profile') => {
    setHudState({ isOpen: true, tab });
  };

  const updateData = (newData) => {
    setPortfolioData(newData);
  };

  const resetData = () => {
    if (window.confirm("ARE YOU SURE YOU WANT TO RESET ALL PERSISTED DATA AND RESTORE DEFAULT CONFIGURATIONS?")) {
      setPortfolioData(defaultPortfolioData);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  const handleUpdateCertificates = (certs) => {
    const updated = { ...portfolioData, certificates: certs };
    setPortfolioData(updated);
  };

  const handleUpdateCgpa = (cgpaValue) => {
    const updated = {
      ...portfolioData,
      profile: { ...portfolioData.profile, cgpa: cgpaValue }
    };
    setPortfolioData(updated);
  };

  const showCertifications = isAdminLoggedIn || (portfolioData.certificates && portfolioData.certificates.length > 0);
  const showAchievements = isAdminLoggedIn || (portfolioData.achievements && portfolioData.achievements.length > 0);

  const navLinks = [
    { label: 'Bio', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Study Line', href: '#education' },
    { label: 'Projects', href: '#projects' },
    ...(showCertifications ? [{ label: 'Credentials', href: '#certifications' }] : []),
    ...(showAchievements ? [{ label: 'Awards & Achievements', href: '#achievements' }] : []),
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <div className="relative min-h-screen selection:bg-primary/20 selection:text-white">
      {/* Background canvas particle system */}
      <ParticleCanvas />

      {/* Custom Crosshair Cursor */}
      <CustomCursor />

      {/* Navigation Header HUD */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#050505]/70 backdrop-blur-md border-b border-white/5 px-6 py-4 animate-fade-in">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="#" className="flex items-center gap-2 select-none group">
            <div className="w-7 h-7 rounded bg-primary/10 border border-primary/40 flex items-center justify-center overflow-hidden transition-all group-hover:border-primary">
              <img src="/logo.png" alt="JR Logo" className="w-5 h-5 object-contain" />
            </div>
            <span className="font-orbitron font-extrabold text-white text-xs tracking-widest uppercase group-hover:text-primary transition-colors">
              {portfolioData.profile.name || "Jairaj Reddy"}
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-8 font-orbitron text-[10px] tracking-widest uppercase">
            {navLinks.map((link) => (
              <a 
                key={link.href} 
                href={link.href} 
                className="text-gray-400 hover:text-white hover:text-glow transition-all"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {isAdminLoggedIn && (
              <button 
                onClick={() => openHud('profile')}
                className="px-3.5 py-1.5 bg-primary/10 hover:bg-primary/20 border border-primary/40 rounded-lg font-orbitron text-[10px] tracking-wider text-white transition-all text-glow uppercase flex items-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '10s' }} />
                <span>Ctrl Deck</span>
                <span className="text-gray-500 hidden md:inline">[ESC]</span>
              </button>
            )}

            {!isAdminLoggedIn && (
              <div className="w-1 h-1 bg-transparent pointer-events-none opacity-0" />
            )}

            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="w-8 h-8 rounded border border-white/10 hover:border-primary/50 flex items-center justify-center text-white lg:hidden transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="absolute top-[65px] left-0 right-0 bg-[#050505]/95 border-b border-white/10 backdrop-blur-xl py-6 flex flex-col items-center gap-4 lg:hidden animate-fade-in font-orbitron text-[10px] tracking-widest uppercase select-none z-30">
            {navLinks.map((link) => (
              <a 
                key={link.href} 
                href={link.href} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-400 hover:text-white py-2"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Main Sections */}
      <main className="relative z-10 w-full min-h-screen">
        <Hero 
          profile={portfolioData.profile} 
          socials={portfolioData.socials}
          onOpenHud={openHud} 
          isAdmin={isAdminLoggedIn}
          onViewResume={() => setIsResumeOpen(true)}
        />
        
        <About 
          portfolioData={portfolioData} 
          onOpenHud={openHud} 
          isAdmin={isAdminLoggedIn}
        />
        
        <Skills skills={portfolioData.skills} />
        
        <StudyLine 
          onOpenHud={openHud}
          isAdmin={isAdminLoggedIn}
        />
        
        <Projects 
          projects={portfolioData.projects} 
          onOpenHud={openHud} 
          isAdmin={isAdminLoggedIn}
        />
        
        {showCertifications && (
          <Certifications 
            certificates={portfolioData.certificates}
            onUpdateCertificates={handleUpdateCertificates}
            onOpenHud={openHud}
            isAdmin={isAdminLoggedIn}
          />
        )}
        
        {showAchievements && (
          <Achievements 
            achievements={portfolioData.achievements} 
            onOpenHud={openHud}
            isAdmin={isAdminLoggedIn}
          />
        )}
        
        <Contact 
          socials={portfolioData.socials} 
          onOpenHud={openHud} 
          isAdmin={isAdminLoggedIn}
        />
      </main>

      <Footer name={portfolioData.profile.name} />

      <HudDashboard 
        isOpen={hudState.isOpen}
        onClose={() => setHudState(prev => ({ ...prev, isOpen: false }))}
        portfolioData={portfolioData}
        activeTab={hudState.tab}
        onUpdateData={updateData}
        onResetData={resetData}
      />

      <ResumeViewer 
        isOpen={isResumeOpen} 
        onClose={() => setIsResumeOpen(false)} 
        portfolioData={portfolioData} 
      />
    </div>
  );
}

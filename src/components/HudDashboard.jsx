import React, { useState, useEffect } from 'react';
import { 
  X, Settings, User, Share2, Upload, 
  Briefcase, FileText, GraduationCap, Award,
  CheckCircle2, RefreshCw, Download, Info, ShieldCheck, Lock, Unlock, Database, Save,
  Code2
} from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '../firebase';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { uploadFileToStorage } from '../utils/fileUploader';
import { 
  getGoogleDriveDirectLink, 
  getGoogleDrivePreviewLink, 
  isGoogleDriveLink 
} from '../utils/googleDriveHelper';

export default function HudDashboard({ 
  isOpen, 
  onClose, 
  portfolioData, 
  onUpdateData, 
  onResetData,
  activeTab: externalActiveTab
}) {
  const [activeTab, setActiveTab] = useState('profile');
  const [successMessage, setSuccessMessage] = useState('');
  const [adminUser, setAdminUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [certFileBuffer, setCertFileBuffer] = useState(null);

  // Local state buffer to prevent real-time typing race conditions/reversions
  const [localData, setLocalData] = useState(() => ({
    ...portfolioData,
    skills: portfolioData.skills || []
  }));
  const [hasChanges, setHasChanges] = useState(false);

  // Sync local buffer when portfolioData changes from cloud, but only if user is not actively editing
  useEffect(() => {
    if (!isOpen) return;
    setLocalData({ ...portfolioData });
    setHasChanges(false);
  }, [portfolioData, isOpen]);

  // Sync activeTab with external state when Control Deck is opened/tab is switched from outside
  useEffect(() => {
    if (isOpen && externalActiveTab) {
      setActiveTab(externalActiveTab);
    }
  }, [externalActiveTab, isOpen]);

  // Monitor Auth state
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAdminUser(user);
    });
    return () => unsubscribe();
  }, []);

  const triggerSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3500);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { x: 0.9, y: 0.8 },
      colors: ['#A855F7', '#7C3AED', '#C084FC']
    });
  };

  // Commit changes to local state & Firestore
  const handleSaveAndSync = async () => {
    setIsSyncing(true);
    try {
      // 1. Update React Main App State
      onUpdateData(localData);

      // 2. Write to Firebase Firestore if logged in
      if (isFirebaseConfigured && adminUser) {
        await setDoc(doc(db, 'portfolio', 'jairaj_reddy'), localData);
        triggerSuccess('Cloud Database Synchronized Successfully!');
      } else {
        triggerSuccess('Local Storage Sandbox State Saved!');
      }
      setHasChanges(false);
    } catch (e) {
      console.error("Database sync failure:", e);
      alert(`DATABASE WRITE ERROR!\n\nReason: ${e.message || e.code || 'Sync Timeout'}\n\nPlease verify your Firestore Rules, login status, or if your document size is too large.`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleProfileChange = (field, val) => {
    setLocalData(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: val
      }
    }));
    setHasChanges(true);
  };

  const handleSocialChange = (field, val) => {
    setLocalData(prev => ({
      ...prev,
      socials: {
        ...prev.socials,
        [field]: val
      }
    }));
    setHasChanges(true);
  };

  const handleProjectLinkChange = (index, field, val) => {
    const updatedProjects = [...localData.projects];
    let cleanedVal = val;
    if (field === 'image' && isGoogleDriveLink(val)) {
      cleanedVal = getGoogleDriveDirectLink(val);
    }
    updatedProjects[index] = {
      ...updatedProjects[index],
      [field]: cleanedVal
    };
    setLocalData(prev => ({
      ...prev,
      projects: updatedProjects
    }));
    setHasChanges(true);
  };

  const handleFileUpload = async (e, type, extraIndex = null) => {
    const file = e.target.files[0];
    if (!file) return;

    if (type === 'resume') {
      setIsParsingResume(true);
      const arrayBufferReader = new FileReader();
      
      arrayBufferReader.onload = async () => {
        const arrayBuffer = arrayBufferReader.result;
        let extractedText = '';
        let parseError = null;
        
        try {
          const fileExtension = file.name.split('.').pop().toLowerCase();
          
          if (fileExtension === 'pdf') {
            const { extractTextFromPdf } = await import('../utils/resumeParser');
            extractedText = await extractTextFromPdf(arrayBuffer);
          } else if (fileExtension === 'docx') {
            const { extractTextFromDocx } = await import('../utils/resumeParser');
            extractedText = await extractTextFromDocx(arrayBuffer);
          } else {
            const decoder = new TextDecoder('utf-8');
            extractedText = decoder.decode(arrayBuffer);
          }
          
          if (!extractedText || extractedText.trim().length === 0) {
            throw new Error("Empty document or unreadable character streams.");
          }
        } catch (err) {
          console.error("Resume parsing error:", err);
          parseError = err.message;
        }

        try {
          const finalUrl = await uploadFileToStorage(file, 'resumes', file.name);
          
          let parsedData = null;
          if (extractedText) {
            try {
              const { parseResumeText } = await import('../utils/resumeParser');
              parsedData = parseResumeText(extractedText);
            } catch (err) {
              console.error("Heuristic parser failed:", err);
            }
          }

          setLocalData(prev => {
            const updated = { ...prev };
            
            updated.profile = {
              ...updated.profile,
              resume: {
                name: file.name,
                size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
                url: finalUrl,
                extractedText: extractedText || parseError || 'Empty or corrupted characters extracted.'
              }
            };

            // Merge detected fields into local buffer
            if (parsedData) {
              if (parsedData.name) updated.profile.name = parsedData.name;
              if (parsedData.cgpa) updated.profile.cgpa = parsedData.cgpa;
              if (parsedData.bio) updated.profile.bio = parsedData.bio;
              
              if (!updated.socials) updated.socials = {};
              if (parsedData.github) updated.socials.github = parsedData.github;
              if (parsedData.linkedin) updated.socials.linkedin = parsedData.linkedin;
            }
            
            return updated;
          });
          
          setHasChanges(true);
          
          if (parseError) {
            triggerSuccess(`Resume Buffered, but Text Extraction Failed: ${parseError}`);
          } else if (parsedData) {
            triggerSuccess('DECRYPTION COMPLETE: Dossier Text Extracted & Bio Populated!');
          } else {
            triggerSuccess('Resume Dossier uploaded successfully!');
          }
        } catch (uploadErr) {
          console.error("Resume upload failed:", uploadErr);
          alert("Failed to upload resume to Storage.");
        } finally {
          setIsParsingResume(false);
        }
      };
      
      arrayBufferReader.readAsArrayBuffer(file);
      
    } else {
      const isImage = file.type.startsWith('image/');
      
      if (type === 'project_image' && isImage && extraIndex !== null) {
        setIsSyncing(true);
        import('../utils/imageCompressor').then(async ({ compressImage }) => {
          try {
            const compressedBase64 = await compressImage(file);
            if (!compressedBase64) {
              throw new Error("Compression returned empty data.");
            }
            const finalUrl = await uploadFileToStorage(compressedBase64, 'projects', file.name);
            setLocalData(prev => {
              const updatedProjects = prev.projects.map(p => {
                if (String(p.id) === String(extraIndex)) {
                  return { ...p, image: finalUrl };
                }
                return p;
              });
              return { ...prev, projects: updatedProjects };
            });
            setHasChanges(true);
            triggerSuccess('Project Image Uploaded Successfully!');
          } catch (err) {
            console.error("Compression failed, falling back to raw upload:", err);
            const reader = new FileReader();
            reader.onloadend = async () => {
              try {
                const base64Data = reader.result;
                const finalUrl = await uploadFileToStorage(base64Data, 'projects', file.name);
                setLocalData(prev => {
                  const updatedProjects = prev.projects.map(p => {
                    if (String(p.id) === String(extraIndex)) {
                      return { ...p, image: finalUrl };
                    }
                    return p;
                  });
                  return { ...prev, projects: updatedProjects };
                });
                setHasChanges(true);
                triggerSuccess('Project Image Uploaded (Fallback)!');
              } catch (uploadErr) {
                console.error(uploadErr);
              }
            };
            reader.readAsDataURL(file);
          } finally {
            setIsSyncing(false);
          }
        });
        return;
      }

      if (type === 'achievement_proof' && isImage) {
        setIsSyncing(true);
        import('../utils/imageCompressor').then(async ({ compressImage }) => {
          try {
            const compressedBase64 = await compressImage(file);
            if (!compressedBase64) {
              throw new Error("Compression returned empty data.");
            }
            const finalUrl = await uploadFileToStorage(compressedBase64, 'achievements', file.name);
            const newAch = {
              id: Date.now(),
              title: file.name.split('.')[0].replace(/[-_]/g, ' '),
              category: 'Competition',
              description: 'Document proof uploaded.',
              proof: finalUrl
            };
            setLocalData(prev => ({
              ...prev,
              achievements: [...prev.achievements, newAch]
            }));
            setHasChanges(true);
            triggerSuccess('Achievement Image Uploaded Successfully!');
          } catch (err) {
            console.error("Compression failed, falling back to raw upload:", err);
            const reader = new FileReader();
            reader.onloadend = async () => {
              try {
                const base64Data = reader.result;
                const finalUrl = await uploadFileToStorage(base64Data, 'achievements', file.name);
                const newAch = {
                  id: Date.now(),
                  title: file.name.split('.')[0].replace(/[-_]/g, ' '),
                  category: 'Competition',
                  description: 'Document proof uploaded.',
                  proof: finalUrl
                };
                setLocalData(prev => ({
                  ...prev,
                  achievements: [...prev.achievements, newAch]
                }));
                setHasChanges(true);
                triggerSuccess('Achievement Proof Uploaded (Fallback)!');
              } catch (uploadErr) {
                console.error(uploadErr);
              }
            };
            reader.readAsDataURL(file);
          } finally {
            setIsSyncing(false);
          }
        });
        return;
      }

      setIsSyncing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const base64Data = reader.result;
          
          if (type === 'certificate') {
            const finalUrl = await uploadFileToStorage(base64Data, 'certificates', file.name);
            const newCert = {
              id: Date.now() + Math.random(),
              title: file.name.split('.')[0].replace(/[-_]/g, ' '),
              org: 'Verified Credential Link',
              date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
              link: '#',
              file: finalUrl,
              fileName: file.name
            };
            setLocalData(prev => ({
              ...prev,
              certificates: [...prev.certificates, newCert]
            }));
            setHasChanges(true);
            triggerSuccess('Certificate Uploaded Successfully!');
          } else if (type === 'project_image' && extraIndex !== null) {
            const finalUrl = await uploadFileToStorage(base64Data, 'projects', file.name);
            setLocalData(prev => {
              const updatedProjects = prev.projects.map(p => {
                if (String(p.id) === String(extraIndex)) {
                  return { ...p, image: finalUrl };
                }
                return p;
              });
              return { ...prev, projects: updatedProjects };
            });
            setHasChanges(true);
            triggerSuccess('Project Image Uploaded Successfully!');
          } else if (type === 'achievement_proof') {
            const finalUrl = await uploadFileToStorage(base64Data, 'achievements', file.name);
            const newAch = {
              id: Date.now(),
              title: file.name.split('.')[0].replace(/[-_]/g, ' '),
              category: 'Competition',
              description: 'Document proof uploaded.',
              proof: finalUrl
            };
            setLocalData(prev => ({
              ...prev,
              achievements: [...prev.achievements, newAch]
            }));
            setHasChanges(true);
            triggerSuccess('Achievement Proof Uploaded Successfully!');
          }
        } catch (uploadErr) {
          console.error("Upload failed:", uploadErr);
          alert("Failed to upload file.");
        } finally {
          setIsSyncing(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCertFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const isImage = file.type.startsWith('image/');
    const sizeLimit = isImage ? 5 * 1024 * 1024 : 1024 * 1024; // 5MB for images, 1MB for PDFs

    if (file.size > sizeLimit) {
      if (isImage) {
        alert(`WARNING: Image size (${(file.size / 1024 / 1024).toFixed(1)} MB) is very large. We will compress it, but extremely large files may cause performance issues.`);
      } else {
        alert(`WARNING: File size (${(file.size / 1024).toFixed(0)} KB) exceeds 1 MB. Since PDFs/documents cannot be compressed, this is likely to exceed Firestore's 1 MiB document size limit and fail to sync.`);
      }
    }

    if (file.type.startsWith('image/')) {
      import('../utils/imageCompressor').then(async ({ compressImage }) => {
        try {
          const compressedBase64 = await compressImage(file);
          if (!compressedBase64) {
            throw new Error("Compression returned empty data.");
          }
          setCertFileBuffer({
            name: file.name,
            data: compressedBase64
          });
          triggerSuccess('Certificate Image Compressed & Buffered!');
        } catch (err) {
          console.error("Compression failed, falling back to raw upload:", err);
          const reader = new FileReader();
          reader.onloadend = () => {
            setCertFileBuffer({
              name: file.name,
              data: reader.result
            });
            triggerSuccess('Certificate loaded to buffer (Uncompressed)!');
          };
          reader.readAsDataURL(file);
        }
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCertFileBuffer({
        name: file.name,
        data: reader.result
      });
      triggerSuccess('Certificate document loaded to buffer!');
    };
    reader.readAsDataURL(file);
  };

  const handleAddCertificate = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    let directFileUrl = formData.get('directFileUrl');
    if (directFileUrl && isGoogleDriveLink(directFileUrl)) {
      directFileUrl = getGoogleDrivePreviewLink(directFileUrl);
    }
    
    if (!certFileBuffer && !directFileUrl) {
      alert("Please upload/select a certificate document file OR paste a direct document URL first!");
      return;
    }

    setIsSyncing(true);
    try {
      let finalUrl = directFileUrl || '#';
      let fileName = directFileUrl ? 'External_Document' : '';

      if (certFileBuffer) {
        finalUrl = await uploadFileToStorage(certFileBuffer.data, 'certificates', certFileBuffer.name);
        fileName = certFileBuffer.name;
      }

      const newCert = {
        id: Date.now() + Math.random(),
        title: formData.get('title') || 'Certified Developer',
        org: formData.get('org') || 'Verifying Institution',
        date: formData.get('date') || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        link: formData.get('link') || '#',
        file: finalUrl,
        fileName: fileName
      };

      setLocalData(prev => ({
        ...prev,
        certificates: [newCert, ...prev.certificates]
      }));
      setHasChanges(true);
      setCertFileBuffer(null);
      e.target.reset();
      triggerSuccess('Certificate Injected & Uploaded!');
    } catch (err) {
      console.error(err);
      alert("Failed to upload certificate document.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddProject = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    let imageUrl = formData.get('imageUrl') || null;
    if (imageUrl && isGoogleDriveLink(imageUrl)) {
      imageUrl = getGoogleDriveDirectLink(imageUrl);
    }
    
    const newProj = {
      id: Date.now(),
      title: formData.get('title') || 'New Software Release',
      description: formData.get('description') || 'Custom project details.',
      tech: (formData.get('tech') || 'React, PyTorch').split(',').map(s => s.trim()),
      github: formData.get('github') || '',
      demo: formData.get('demo') || '',
      image: imageUrl
    };

    setLocalData(prev => ({
      ...prev,
      projects: [newProj, ...prev.projects]
    }));
    setHasChanges(true);
    e.target.reset();
    triggerSuccess('Project Injected to Buffer!');
  };

  const handleAddAchievement = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    let directProofUrl = formData.get('directProofUrl') || null;
    if (directProofUrl && isGoogleDriveLink(directProofUrl)) {
      directProofUrl = getGoogleDriveDirectLink(directProofUrl);
    }
    
    const newAch = {
      id: Date.now(),
      title: formData.get('title') || 'Competition Winner',
      category: formData.get('category') || 'Competition',
      description: formData.get('description') || 'Descriptive details logged.',
      proof: directProofUrl
    };

    setLocalData(prev => ({
      ...prev,
      achievements: [newAch, ...prev.achievements]
    }));
    setHasChanges(true);
    e.target.reset();
    triggerSuccess('Achievement Logged to Buffer!');
  };

  const getAutoGlow = (name, chosenColor) => {
    if (chosenColor && chosenColor !== 'auto') {
      switch (chosenColor) {
        case 'cyan': return 'shadow-[0_0_15px_#61dafb]/40 text-[#61dafb]';
        case 'purple': return 'shadow-[0_0_15px_#a855f7]/40 text-[#a855f7]';
        case 'yellow': return 'shadow-[0_0_15px_#f7df1e]/40 text-[#f7df1e]';
        case 'green': return 'shadow-[0_0_15px_#47a248]/40 text-[#47a248]';
        case 'red': return 'shadow-[0_0_15px_#ee4c2c]/40 text-[#ee4c2c]';
        case 'blue': return 'shadow-[0_0_15px_#1572b6]/40 text-[#1572b6]';
        case 'orange': return 'shadow-[0_0_15px_#ff9900]/40 text-[#ff9900]';
        case 'white': return 'shadow-[0_0_15px_#ffffff]/20 text-white';
      }
    }
    
    const n = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (n.includes('python')) return 'shadow-[0_0_15px_#3776ab]/40 text-[#3776ab]';
    if (n.includes('pytorch')) return 'shadow-[0_0_15px_#ee4c2c]/40 text-[#ee4c2c]';
    if (n.includes('react')) return 'shadow-[0_0_15px_#61dafb]/40 text-[#61dafb]';
    if (n.includes('springboot')) return 'shadow-[0_0_15px_#6db33f]/40 text-[#6db33f]';
    if (n.includes('nodejs')) return 'shadow-[0_0_15px_#339933]/40 text-[#339933]';
    if (n.includes('express')) return 'shadow-[0_0_15px_#ffffff]/20 text-white';
    if (n.includes('javascript') || n === 'js') return 'shadow-[0_0_15px_#f7df1e]/40 text-[#f7df1e]';
    if (n.includes('html')) return 'shadow-[0_0_15px_#e34f26]/40 text-[#e34f26]';
    if (n.includes('css')) return 'shadow-[0_0_15px_#1572b6]/40 text-[#1572b6]';
    if (n.includes('mysql')) return 'shadow-[0_0_15px_#00758f]/40 text-[#00758f]';
    if (n.includes('postgres')) return 'shadow-[0_0_15px_#336791]/40 text-[#336791]';
    if (n.includes('mongo')) return 'shadow-[0_0_15px_#47a248]/40 text-[#47a248]';
    if (n.includes('aws')) return 'shadow-[0_0_15px_#ff9900]/40 text-[#ff9900]';
    if (n.includes('java')) return 'shadow-[0_0_15px_#007396]/40 text-[#007396]';
    if (n.includes('c')) return 'shadow-[0_0_15px_#a8b9cc]/40 text-[#a8b9cc]';
    return 'shadow-[0_0_15px_#a855f7]/40 text-[#a855f7]';
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name') || '';
    const domainTitle = formData.get('domain') || '';
    const chosenColor = formData.get('color') || 'auto';
    const customIconKey = formData.get('iconKey') || '';

    if (!name.trim()) return;

    const skillId = customIconKey.trim().toLowerCase() || name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const glowClass = getAutoGlow(name, chosenColor);

    const newSkill = {
      name: name.trim(),
      id: skillId,
      glow: glowClass
    };

    setLocalData(prev => {
      const updatedSkills = prev.skills.map(domain => {
        if (domain.title === domainTitle) {
          return {
            ...domain,
            skills: [...domain.skills, newSkill]
          };
        }
        return domain;
      });
      return { ...prev, skills: updatedSkills };
    });
    setHasChanges(true);
    e.target.reset();
    triggerSuccess('Skill Injected to Buffer!');
  };

  const handleDeleteSkill = (domainTitle, skillName) => {
    setLocalData(prev => {
      const updatedSkills = prev.skills.map(domain => {
        if (domain.title === domainTitle) {
          return {
            ...domain,
            skills: domain.skills.filter(s => s.name !== skillName)
          };
        }
        return domain;
      });
      return { ...prev, skills: updatedSkills };
    });
    setHasChanges(true);
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) return;
    setAuthError('');
    try {
      await signInWithEmailAndPassword(auth, loginForm.email, loginForm.password);
      triggerSuccess('Clearance Granted. Live Sync Active.');
      setLoginForm({ email: '', password: '' });
    } catch (err) {
      setAuthError(err.message.replace('Firebase: ', ''));
    }
  };

  const handleAdminLogout = async () => {
    if (!isFirebaseConfigured) return;
    try {
      await signOut(auth);
      triggerSuccess('Clearance revoked. Local sandbox active.');
    } catch (e) {
      console.error(e);
    }
  };

  const downloadConfig = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(localData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href",     dataStr);
    downloadAnchor.setAttribute("download", `portfolio_config.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerSuccess('Configuration Downloaded!');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full max-w-lg z-50 bg-[#07070a]/95 border-l border-primary/20 shadow-2xl flex flex-col backdrop-blur-xl">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/50 text-glow">
            <Settings className="w-4 h-4 text-glow animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div>
            <h3 className="font-orbitron font-bold text-white text-sm tracking-wider uppercase">Command Control Deck</h3>
            <p className="text-[10px] font-mono text-glow">
              {adminUser ? 'STATUS: LIVEDB_SYNC_ACTIVE' : 'STATUS: LOCAL_SANDBOX_ACTIVE'}
            </p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="w-8 h-8 rounded-full border border-white/10 hover:border-primary/50 flex items-center justify-center transition-all bg-white/5"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-black/40 border-b border-white/5 overflow-x-auto no-scrollbar scroll-smooth font-orbitron select-none">
        {[
          { id: 'profile', icon: User, label: 'Bio & CGPA' },
          { id: 'socials', icon: Share2, label: 'Links' },
          { id: 'documents', icon: FileText, label: 'Uploads' },
          { id: 'projects', icon: Briefcase, label: 'Projects' },
          { id: 'skills', icon: Code2, label: 'Skills' },
          { id: 'achievements', icon: Award, label: 'Awards & Achievements' },
          { id: 'clearance', icon: ShieldCheck, label: 'Clearance' },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs tracking-widest whitespace-nowrap transition-all uppercase ${
                activeTab === tab.id 
                  ? 'border-primary text-glow text-white bg-primary/5' 
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {successMessage && (
          <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-2 text-green-400 font-mono text-xs animate-bounce">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {isSyncing && (
          <div className="p-2 bg-primary/10 border border-primary/20 rounded-lg flex items-center justify-center gap-2 text-glow text-xs text-primary font-mono animate-pulse">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>SYNCING REALTIME CLOUD CHANNELS...</span>
          </div>
        )}

        {hasChanges && (
          <div className="p-2.5 bg-purple-500/10 border border-purple-500/30 rounded-lg flex items-center justify-between text-xs font-mono text-purple-300 animate-pulse">
            <span>UNSAVED CHANGES IN BUFFER MATRIX</span>
            <button 
              onClick={handleSaveAndSync}
              className="px-2.5 py-1 bg-primary/20 hover:bg-primary border border-primary text-white text-[10px] font-orbitron rounded transition-all flex items-center gap-1"
            >
              <Save className="w-3 h-3" />
              SAVE NOW
            </button>
          </div>
        )}

        {!adminUser && activeTab !== 'clearance' && (
          <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start gap-2.5">
            <Lock className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="block text-[10px] font-orbitron font-bold text-amber-300 tracking-wider uppercase">SANDBOX LOCK: READ-ONLY DATABASE</span>
              <p className="text-[10px] text-gray-400 font-sans leading-normal">
                You are editing a temporary local state buffer. To persist changes directly to Firebase Firestore, access the **Clearance** tab and log in.
              </p>
            </div>
          </div>
        )}

        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <h4 className="text-xs font-orbitron tracking-wider text-primary uppercase">Identity Matrix</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-[9px] font-mono text-gray-500 uppercase mb-1">Developer Name</label>
                <input 
                  type="text" 
                  value={localData.profile.name || ''} 
                  onChange={(e) => handleProfileChange('name', e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-mono text-gray-500 uppercase mb-1">Professional Core Role</label>
                <input 
                  type="text" 
                  value={localData.profile.role || ''} 
                  onChange={(e) => handleProfileChange('role', e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-mono text-gray-500 uppercase mb-1">Academics CGPA</label>
                <div className="flex gap-2 items-center">
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    max="10"
                    placeholder="e.g. 9.42"
                    value={localData.profile.cgpa || ''} 
                    onChange={(e) => handleProfileChange('cgpa', e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none font-mono"
                  />
                  <span className="text-xs font-mono text-gray-500">/10.0</span>
                </div>
              </div>
              <div>
                <label className="block text-[9px] font-mono text-gray-500 uppercase mb-1">Subtle Bio Summary</label>
                <textarea 
                  rows={6}
                  value={localData.profile.bio || ''} 
                  onChange={(e) => handleProfileChange('bio', e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-primary/50 focus:outline-none font-sans leading-relaxed"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Socials */}
        {activeTab === 'socials' && (
          <div className="space-y-4">
            <h4 className="text-xs font-orbitron tracking-wider text-primary uppercase">Relay Links (Social Network)</h4>
            <div className="space-y-3">
              {[
                { id: 'github', label: 'GitHub Link', placeholder: 'https://github.com/yourprofile' },
                { id: 'linkedin', label: 'LinkedIn Link', placeholder: 'https://linkedin.com/in/yourprofile' },
                { id: 'leetcode', label: 'LeetCode Link', placeholder: 'https://leetcode.com/yourprofile' },
                { id: 'codechef', label: 'CodeChef Link', placeholder: 'https://codechef.com/users/yourprofile' },
              ].map((soc) => (
                <div key={soc.id}>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1">{soc.label}</label>
                  <input 
                    type="url" 
                    placeholder={soc.placeholder}
                    value={localData.socials[soc.id] || ''} 
                    onChange={(e) => handleSocialChange(soc.id, e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-primary/50 focus:outline-none font-mono"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Documents */}
        {activeTab === 'documents' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h4 className="text-xs font-orbitron tracking-wider text-primary uppercase">Academic Credentials Matrix</h4>
              <div className="border border-dashed border-white/10 rounded-xl p-4 bg-black/30 flex flex-col items-center justify-center text-center">
                <FileText className="w-8 h-8 text-glow mb-2" />
                <span className="text-xs font-orbitron font-semibold text-white mb-1">Resume / CV</span>
                <span className="text-[10px] text-gray-500 font-mono mb-3 text-center px-2">
                  {isParsingResume ? (
                    <span className="text-primary text-glow animate-pulse block">DECRYPTING TEXT AND MAPPING KEYWORDS...</span>
                  ) : localData.profile.resume ? (
                    `FILE: ${localData.profile.resume.name} (${localData.profile.resume.size})`
                  ) : (
                    'STATUS: RESUME_ABSENT'
                  )}
                </span>
                
                <label className="cursor-pointer bg-primary/20 hover:bg-primary/30 border border-primary/40 px-4 py-2 rounded-lg text-xs font-orbitron text-white transition-all text-glow">
                  Upload Resume
                  <input 
                    type="file" 
                    accept=".pdf,.docx,.doc" 
                    onChange={(e) => handleFileUpload(e, 'resume')} 
                    className="hidden" 
                  />
                </label>

                <div className="flex flex-col gap-2 w-full mt-3 pt-3 border-t border-white/5 text-left">
                  <label className="block text-[9px] font-mono text-gray-400 uppercase">Or paste direct PDF URL (e.g., GitHub, Drive)</label>
                  <input
                    type="url"
                    placeholder="https://example.com/resume.pdf"
                    value={(localData.profile.resume && localData.profile.resume.url) || ''}
                    onChange={(e) => {
                      let urlValue = e.target.value;
                      if (urlValue && isGoogleDriveLink(urlValue)) {
                        urlValue = getGoogleDrivePreviewLink(urlValue);
                      }
                      setLocalData(prev => {
                        const updated = { ...prev };
                        if (!updated.profile.resume) {
                          updated.profile.resume = {
                            name: 'External_Resume.pdf',
                            size: 'External URL',
                            extractedText: 'No text extracted. Reading from external link.'
                          };
                        }
                        updated.profile.resume.url = urlValue;
                        return updated;
                      });
                      setHasChanges(true);
                    }}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                  />
                  <p className="text-[8px] text-gray-500 font-sans mt-0.5 leading-relaxed">
                    💡 Google Drive links are auto-converted! Make sure to set Google Drive file sharing to <strong className="text-primary">"Anyone with the link can view"</strong>.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-orbitron tracking-wider text-primary uppercase">Certifications Matrix</h4>
              
              {/* Form to inject structured certificate details */}
              <form onSubmit={handleAddCertificate} className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-3">
                <span className="block text-[10px] font-orbitron text-glow text-white tracking-widest uppercase font-bold">Inject Certificate Details</span>
                
                <div>
                  <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Certificate Title</label>
                  <input 
                    type="text" 
                    name="title" 
                    required 
                    placeholder="e.g. AWS Solutions Architect" 
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                  />
                </div>
                
                <div>
                  <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Issuing Organization</label>
                  <input 
                    type="text" 
                    name="org" 
                    required 
                    placeholder="e.g. Amazon Web Services" 
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Issue Date</label>
                    <input 
                      type="text" 
                      name="date" 
                      required 
                      placeholder="e.g. Jun 2026" 
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Verification Link (Url)</label>
                    <input 
                      type="url" 
                      name="link" 
                      placeholder="https://..." 
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[8px] font-mono text-gray-500 uppercase mb-1">Upload Document File (PDF, PNG, JPG)</label>
                  <div className="border border-dashed border-white/10 rounded-lg p-3 bg-black/30 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-gray-400 font-mono mb-2 truncate max-w-[200px]">
                      {certFileBuffer ? `BUFFERED: ${certFileBuffer.name}` : 'No document selected'}
                    </span>
                    <label className="cursor-pointer bg-white/5 border border-white/10 hover:border-primary/45 px-3 py-1.5 rounded text-[9px] font-orbitron text-white transition-all uppercase tracking-wide">
                      Select Document
                      <input 
                        type="file" 
                        accept=".pdf,image/png,image/jpeg,image/jpg" 
                        onChange={handleCertFileChange} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                  <div className="mt-2">
                    <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Or paste Document/Image URL directly</label>
                    <input 
                      type="url" 
                      name="directFileUrl"
                      placeholder="https://example.com/certificate.pdf" 
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                    />
                    <p className="text-[8px] text-gray-500 font-sans mt-0.5 leading-relaxed">
                      💡 Google Drive links are auto-converted! Make sure to set Google Drive file sharing to <strong className="text-primary">"Anyone with the link can view"</strong>.
                    </p>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 bg-primary/20 hover:bg-primary/30 border border-primary/50 text-[10px] font-orbitron tracking-widest text-white uppercase rounded-lg transition-all text-glow"
                >
                  Inject Certificate Node
                </button>
              </form>

              {/* List of active certificates */}
              {localData.certificates.length > 0 && (
                <div className="space-y-2 mt-4 max-h-48 overflow-y-auto pr-1">
                  <span className="block text-[9px] font-orbitron text-gray-500 tracking-wider uppercase font-bold mb-1">Active Credentials Registry</span>
                  {localData.certificates.map((cert) => (
                    <div key={cert.id} className="flex justify-between items-center p-2.5 bg-white/5 border border-white/5 rounded-lg text-xs font-mono">
                      <div className="truncate pr-4">
                        <p className="font-semibold text-white truncate">{cert.title}</p>
                        <p className="text-[10px] text-gray-500">{cert.org} | {cert.date}</p>
                      </div>
                      <button 
                        onClick={() => {
                          const updated = {
                            ...localData,
                            certificates: localData.certificates.filter(c => c.id !== cert.id)
                          };
                          setLocalData(updated);
                          setHasChanges(true);
                        }}
                        className="text-red-400 hover:text-red-300 text-[9px] font-mono border border-red-500/20 px-2 py-0.5 bg-red-500/5 rounded"
                      >
                        PURGE
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Projects */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <h4 className="text-xs font-orbitron tracking-wider text-primary uppercase">Existing Projects Settings</h4>
            
            <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
              {localData.projects.map((proj, idx) => (
                <div key={proj.id} className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-orbitron text-white font-bold">{proj.title}</span>
                    <button 
                      onClick={() => {
                        const updated = localData.projects.filter(p => String(p.id) !== String(proj.id));
                        setLocalData(prev => ({ ...prev, projects: updated }));
                        setHasChanges(true);
                      }}
                      className="text-red-400 hover:text-red-300 text-[9px] font-mono border border-red-500/20 px-2 py-0.5 bg-red-500/5 rounded"
                    >
                      DELETE
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] font-mono text-gray-400 uppercase">GitHub Url</label>
                      <input 
                        type="url" 
                        value={proj.github || ''} 
                        placeholder="https://github.com..."
                        onChange={(e) => handleProjectLinkChange(idx, 'github', e.target.value)}
                        className="w-full bg-black/40 border border-white/5 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-primary/40 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-mono text-gray-400 uppercase">Live Demo</label>
                      <input 
                        type="url" 
                        value={proj.demo || ''} 
                        placeholder="https://live-app.com..."
                        onChange={(e) => handleProjectLinkChange(idx, 'demo', e.target.value)}
                        className="w-full bg-black/40 border border-white/5 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-primary/40 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 bg-black/40 p-2.5 rounded-lg border border-white/5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-gray-400 font-mono">
                        {proj.image ? 'IMAGE: SYNCED_OK' : 'IMAGE: NOT_FOUND_WARNING'}
                      </span>
                      <label className="cursor-pointer bg-white/5 border border-white/10 hover:border-primary/50 text-[10px] px-2 py-1 rounded text-white font-orbitron transition-all">
                        Upload Image
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => handleFileUpload(e, 'project_image', proj.id)} 
                          className="hidden" 
                        />
                      </label>
                    </div>
                    <div className="flex flex-col gap-1 w-full pt-1.5 border-t border-white/5">
                      <label className="block text-[8px] font-mono text-gray-500 uppercase">Or paste image URL (e.g. Drive, GitHub, Web)</label>
                      <input
                        type="url"
                        placeholder="https://example.com/image.png"
                        value={proj.image || ''}
                        onChange={(e) => handleProjectLinkChange(idx, 'image', e.target.value)}
                        className="w-full bg-black/60 border border-white/10 rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-primary/40 font-mono"
                      />
                      <p className="text-[8px] text-gray-500 font-sans mt-0.5 leading-relaxed">
                        💡 Google Drive links are auto-converted! Make sure to set Google Drive file sharing to <strong className="text-primary">"Anyone with the link can view"</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <hr className="border-white/5" />

            <form onSubmit={handleAddProject} className="p-4 bg-[#0a0a0f] border border-primary/20 rounded-xl space-y-3">
              <h5 className="text-[10px] font-orbitron text-glow text-white tracking-widest uppercase">Inject Project Node</h5>
              
              <div>
                <input 
                  type="text" 
                  name="title" 
                  required 
                  placeholder="Project Title" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
              </div>
              <div>
                <textarea 
                  name="description" 
                  required 
                  placeholder="Short Description" 
                  rows={2}
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-sans"
                />
              </div>
              <div>
                <input 
                  type="text" 
                  name="tech" 
                  placeholder="Tech Stack (comma separated: React, PyTorch)" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="url" 
                  name="github" 
                  placeholder="GitHub URL" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
                <input 
                  type="url" 
                  name="demo" 
                  placeholder="Demo URL" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
              </div>
              <div>
                <input 
                  type="url" 
                  name="imageUrl" 
                  placeholder="Project Image URL (e.g. Google Drive/Web link)" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
                <p className="text-[8px] text-gray-500 font-sans mt-0.5 leading-relaxed">
                  💡 Google Drive links are auto-converted! Make sure to set Google Drive file sharing to <strong className="text-primary">"Anyone with the link can view"</strong>.
                </p>
              </div>
              <button 
                type="submit"
                className="w-full py-2 bg-primary/20 hover:bg-primary/30 border border-primary/50 text-[10px] font-orbitron tracking-widest text-white uppercase rounded-lg transition-all text-glow"
              >
                Create Project
              </button>
            </form>
          </div>
        )}

        {/* Tab 5: Achievements */}
        {activeTab === 'achievements' && (
          <div className="space-y-6">
            <h4 className="text-xs font-orbitron tracking-wider text-primary uppercase">Logged Awards & Achievements ({localData.achievements.length})</h4>
            
            {localData.achievements.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {localData.achievements.map((ach) => (
                  <div key={ach.id} className="p-3 bg-white/5 border border-white/5 rounded-lg flex justify-between items-start text-xs">
                    <div>
                      <span className="badge-cyber text-[8px] py-0 px-1 border-primary/20 mb-1 inline-block">{ach.category}</span>
                      <p className="font-bold text-white font-mono">{ach.title}</p>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate max-w-xs">{ach.description}</p>
                    </div>
                    <button 
                      onClick={() => {
                        const updated = localData.achievements.filter(a => a.id !== ach.id);
                        setLocalData(prev => ({ ...prev, achievements: updated }));
                        setHasChanges(true);
                      }}
                      className="text-red-400 hover:text-red-300 font-mono text-[9px] border border-red-500/20 px-1.5 py-0.5 rounded"
                    >
                      CLEAR
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAchievement} className="p-4 bg-[#0a0a0f] border border-primary/20 rounded-xl space-y-3">
              <h5 className="text-[10px] font-orbitron text-glow text-white tracking-widest uppercase font-bold">Inject Award or Achievement</h5>
              
              <div>
                <input 
                  type="text" 
                  name="title" 
                  required 
                  placeholder="Award or Achievement Title" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select 
                  name="category"
                  className="bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Competition">Competition</option>
                  <option value="Award">Award</option>
                  <option value="Internship">Internship</option>
                </select>
                
                <label className="cursor-pointer bg-white/5 border border-white/10 hover:border-primary/30 text-[10px] text-center flex items-center justify-center rounded-lg text-white font-orbitron transition-all">
                  Upload Proof
                  <input 
                    type="file" 
                    accept=".pdf,image/*" 
                    onChange={(e) => handleFileUpload(e, 'achievement_proof')} 
                    className="hidden" 
                  />
                </label>
              </div>

              <div>
                <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Or paste proof URL directly (e.g. Google Drive PDF/Image)</label>
                <input 
                  type="url" 
                  name="directProofUrl"
                  placeholder="https://drive.google.com/..." 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
                <p className="text-[8px] text-gray-500 font-sans mt-0.5 leading-relaxed">
                  💡 Google Drive links are auto-converted! Make sure to set Google Drive file sharing to <strong className="text-primary">"Anyone with the link can view"</strong>.
                </p>
              </div>
              <div>
                <textarea 
                  name="description" 
                  required 
                  placeholder="Details/Description..." 
                  rows={2}
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-sans"
                />
              </div>
              
              <button 
                type="submit"
                className="w-full py-2 bg-primary/20 hover:bg-primary/30 border border-primary/50 text-[10px] font-orbitron tracking-widest text-white uppercase rounded-lg transition-all text-glow"
              >
                Log Award / Achievement
              </button>
            </form>
          </div>
        )}

        {/* Tab: Skills */}
        {activeTab === 'skills' && (
          <div className="space-y-6">
            <h4 className="text-xs font-orbitron tracking-wider text-primary uppercase">Skills Matrix Registry</h4>
            
            <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
              {(localData.skills || []).map((domain) => (
                <div key={domain.title} className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-2.5">
                  <span className="text-xs font-orbitron text-white font-bold block">{domain.title}</span>
                  <div className="flex flex-wrap gap-2">
                    {domain.skills.map((skill) => (
                      <div key={skill.name} className="flex items-center gap-1.5 px-2.5 py-1 bg-black/40 border border-white/10 rounded-lg text-[10px] font-mono text-white">
                        <span>{skill.name}</span>
                        <span className="text-gray-500 font-sans">({skill.id})</span>
                        <button 
                          onClick={() => handleDeleteSkill(domain.title, skill.name)}
                          className="text-red-400 hover:text-red-300 font-sans ml-1 text-xs font-bold leading-none cursor-pointer"
                          title="Delete Skill"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <hr className="border-white/5" />

            <form onSubmit={handleAddSkill} className="p-4 bg-[#0a0a0f] border border-primary/20 rounded-xl space-y-3">
              <h5 className="text-[10px] font-orbitron text-glow text-white tracking-widest uppercase font-bold">Inject Skill Node</h5>
              
              <div>
                <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Skill Name</label>
                <input 
                  type="text" 
                  name="name" 
                  required 
                  placeholder="e.g. VueJS, Rust, PyTorch" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Domain Category</label>
                  <select 
                    name="domain"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                  >
                    {(localData.skills || []).map((domain) => (
                      <option key={domain.title} value={domain.title}>{domain.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Glow Color</label>
                  <select 
                    name="color"
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                  >
                    <option value="auto">Auto-Detect Brand</option>
                    <option value="cyan">Cyan</option>
                    <option value="purple">Purple</option>
                    <option value="yellow">Yellow</option>
                    <option value="green">Green</option>
                    <option value="red">Red</option>
                    <option value="orange">Orange</option>
                    <option value="blue">Blue</option>
                    <option value="white">White</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[8px] font-mono text-gray-500 uppercase mb-0.5">Icon Key Override (Optional)</label>
                <input 
                  type="text" 
                  name="iconKey" 
                  placeholder="e.g. react, python, mysql, aiml" 
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary/50 font-mono"
                />
                <p className="text-[8px] text-gray-500 font-sans mt-1 leading-normal">
                  💡 Type a standard key (like `react`, `python`, `springboot`, `mysql`, `mongodb`, `aws`, `java`, `c`) to show its icon. If not matched, it defaults to the pulsing network node.
                </p>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-primary/20 hover:bg-primary/30 border border-primary/50 text-[10px] font-orbitron tracking-widest text-white uppercase rounded-lg transition-all text-glow"
              >
                Log Skill Node
              </button>
            </form>
          </div>
        )}

        {/* Tab 6: Clearance (Firebase Auth Login Screen) */}
        {activeTab === 'clearance' && (
          <div className="space-y-6 font-mono text-xs">
            <div className="text-center py-6 border border-white/5 bg-black/30 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary/30" />
              <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-primary/30" />
              
              {adminUser ? (
                <>
                  <Unlock className="w-10 h-10 text-primary text-glow mx-auto mb-3 animate-pulse" />
                  <span className="badge-cyber border-green-500/30 text-green-400 font-bold block w-max mx-auto mb-2">ACCESS_GRANTED_SEC_9</span>
                  <p className="text-[10px] text-gray-400">Logged in as {adminUser.email}</p>
                </>
              ) : (
                <>
                  <Lock className="w-10 h-10 text-glow text-gray-500 mx-auto mb-3" />
                  <span className="badge-cyber border-red-500/30 text-red-400 font-bold block w-max mx-auto mb-2">LOCKED: CLEARANCE_REQUIRED</span>
                  <p className="text-[10px] text-gray-500">Real-time database sync requires administrator credentials.</p>
                </>
              )}
            </div>

            {!isFirebaseConfigured ? (
              <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl flex items-start gap-2 text-red-400">
                <Info className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold font-orbitron uppercase">Firebase Offline (No Keys Detected)</span>
                  <p className="text-[10px] text-gray-400 leading-relaxed">
                    Vite variables are unpopulated. Please duplicate `.env.example` as `.env.local` in the project root and enter your Firebase web app keys to enable authentication and live storage.
                  </p>
                </div>
              </div>
            ) : adminUser ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-xl flex items-start gap-2.5 text-green-400">
                  <Database className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold font-orbitron uppercase">Firestore Live Sync Active</span>
                    <p className="text-[10px] text-gray-400 leading-normal">
                      Every update you make across the Control Deck tabs will immediately execute write triggers directly to your Firestore Cloud project!
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleAdminLogout}
                  className="w-full py-2.5 border border-red-500/30 hover:border-red-500/60 bg-red-500/5 text-red-400 rounded-xl transition-all uppercase tracking-widest text-[10px] font-orbitron"
                >
                  Revoke Security Clearance (Logout)
                </button>
              </div>
            ) : (
              <form onSubmit={handleAdminLogin} className="space-y-4 bg-black/40 p-4 border border-white/5 rounded-xl">
                {authError && (
                  <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded text-red-400 font-semibold text-[10px] leading-normal animate-shake">
                    ERROR: {authError}
                  </div>
                )}
                
                <div>
                  <label className="block text-[9px] text-gray-500 uppercase mb-1">Clearance ID (Email)</label>
                  <input 
                    type="email" 
                    required
                    placeholder="admin@portfolio.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-gray-500 uppercase mb-1">Authorization Decryptor (Password)</label>
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-primary/50 focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-primary/20 hover:bg-primary/30 border border-primary/50 text-[10px] font-orbitron tracking-widest text-white uppercase rounded-xl transition-all text-glow"
                >
                  Request Security Clearance
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Footer controls */}
      <div className="p-6 border-t border-white/5 bg-black/40 flex items-center justify-between gap-4 font-orbitron select-none">
        <button 
          onClick={onResetData}
          className="flex items-center gap-2 border border-white/10 hover:border-red-500/50 px-3 py-2 rounded-lg text-[10px] font-mono text-gray-400 hover:text-red-400 bg-white/5 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          RESET
        </button>

        <div className="flex gap-2">
          {/* Export Config */}
          <button 
            onClick={downloadConfig}
            className="flex items-center gap-2 border border-white/10 hover:border-primary/50 px-3 py-2 rounded-lg text-[10px] text-gray-400 hover:text-white bg-white/5 transition-all"
            title="Download JSON Config Backup"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>

          {/* Core SAVE button: writes local state to React memory and Firestore */}
          <button 
            onClick={handleSaveAndSync}
            className="flex items-center gap-2 bg-primary/20 hover:bg-primary/30 border border-primary/50 px-4 py-2 rounded-lg text-[10px] tracking-widest text-white transition-all text-glow uppercase"
          >
            <Save className="w-3.5 h-3.5" />
            Save Database
          </button>
        </div>
      </div>
    </div>
  );
}

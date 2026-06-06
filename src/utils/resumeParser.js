/**
 * Resume Parser Utility - Client-side text extraction and info heuristic scanning
 * Dynamically imports PDF.js and Mammoth.js from CDN libraries to prevent build bloating
 */

// Loader helper for external scripts
const loadScript = (src) => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = (err) => reject(new Error(`Failed to load dependency: ${src}`));
    document.head.appendChild(script);
  });
};

/**
 * Extracts plain text from a PDF file using PDF.js text layer mapping
 * @param {ArrayBuffer} arrayBuffer 
 * @returns {Promise<string>}
 */
export async function extractTextFromPdf(arrayBuffer) {
  try {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js');
    const pdfjsLib = window['pdfjs-dist/build/pdf'];
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
    
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      // Reconstruction of text lines based on Y coordinate matching
      let lastY = null;
      let pageText = '';
      
      for (const item of textContent.items) {
        if (lastY !== null && Math.abs(item.transform[5] - lastY) > 6) {
          pageText += '\n';
        }
        pageText += item.str + ' ';
        lastY = item.transform[5];
      }
      
      fullText += pageText + '\n\n';
    }
    
    return fullText.trim();
  } catch (error) {
    console.error("PDF extraction error:", error);
    throw new Error(`PDF Reader failure: ${error.message}`);
  }
}

/**
 * Extracts plain text from a DOCX Word Document using Mammoth.js
 * @param {ArrayBuffer} arrayBuffer 
 * @returns {Promise<string>}
 */
export async function extractTextFromDocx(arrayBuffer) {
  try {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
    const mammoth = window.mammoth;
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value || '';
  } catch (error) {
    console.error("DOCX extraction error:", error);
    throw new Error(`Word Document Reader failure: ${error.message}`);
  }
}

/**
 * Scans text content for heuristic profiles matching developer identities
 * @param {string} text 
 * @returns {object}
 */
export function parseResumeText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const result = {
    name: '',
    email: '',
    phone: '',
    github: '',
    linkedin: '',
    cgpa: '',
    skills: [],
    bio: '',
    projects: []
  };

  if (lines.length === 0) return result;

  // 1. Name selection: scan first 5 lines for a standard personal name candidate
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    // A name shouldn't have emails, paths, numbers, or standard role terms
    if (
      line.length > 4 && 
      line.length < 28 && 
      !line.includes('@') && 
      !line.includes('/') && 
      !line.includes(':') && 
      !/\d/.test(line) && 
      !/cv|resume|curriculum|portfolio|page/i.test(line)
    ) {
      result.name = line;
      break;
    }
  }

  // 2. Email Address regex mapping
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi;
  const emailMatch = text.match(emailRegex);
  if (emailMatch) result.email = emailMatch[0];

  // 3. Contact Phone regex
  const phoneRegex = /(\+?\d{1,4}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  const phoneMatch = text.match(phoneRegex);
  if (phoneMatch) result.phone = phoneMatch[0];

  // 4. Social links (GitHub & LinkedIn)
  const githubMatch = text.match(/github\.com\/[a-zA-Z0-9_-]+/i);
  if (githubMatch) result.github = 'https://' + githubMatch[0].toLowerCase();

  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  if (linkedinMatch) result.linkedin = 'https://' + linkedinMatch[0].toLowerCase();

  // 5. CGPA extraction (matching formats like 9.56/10, GPA: 9.56)
  const cgpaRegex = /(?:cgpa|gpa|marks|pointer)\s*(?:of)?\s*[:\-\s]*([0-9]\.[0-9]{1,2})/i;
  const cgpaMatch = text.match(cgpaRegex);
  if (cgpaMatch) {
    result.cgpa = cgpaMatch[1];
  } else {
    // Try matching values followed by "/10"
    const ratioMatch = text.match(/([0-9]\.[0-9]{1,2})\s*\/\s*10/);
    if (ratioMatch) result.cgpa = ratioMatch[1];
  }

  // 6. Bio / Summary selection
  const summaryHeaderIdx = lines.findIndex(l => /summary|objective|profile|about me|professional summary/i.test(l));
  if (summaryHeaderIdx !== -1 && lines[summaryHeaderIdx + 1]) {
    let bioLines = [lines[summaryHeaderIdx + 1]];
    if (lines[summaryHeaderIdx + 2] && lines[summaryHeaderIdx + 2].length > 40 && !/education|experience|skills/i.test(lines[summaryHeaderIdx + 2])) {
      bioLines.push(lines[summaryHeaderIdx + 2]);
    }
    result.bio = bioLines.join(' ');
  }

  // 7. Tech stack keyword catalog scan
  const techMap = [
    { key: 'JavaScript', keywords: ['javascript', 'js', 'es6'] },
    { key: 'ReactJS', keywords: ['react', 'react.js', 'reactjs'] },
    { key: 'NodeJS', keywords: ['node', 'node.js', 'nodejs'] },
    { key: 'ExpressJS', keywords: ['express', 'express.js', 'expressjs'] },
    { key: 'Spring Boot', keywords: ['spring boot', 'springboot'] },
    { key: 'Java', keywords: ['java'] },
    { key: 'C', keywords: ['c'] },
    { key: 'C++', keywords: ['c\\+\\+'] },
    { key: 'Python', keywords: ['python', 'py'] },
    { key: 'PyTorch', keywords: ['pytorch'] },
    { key: 'AWS', keywords: ['aws', 'amazon web services'] },
    { key: 'MySQL', keywords: ['mysql'] },
    { key: 'PostgreSQL', keywords: ['postgresql', 'postgres'] },
    { key: 'MongoDB', keywords: ['mongodb', 'mongo'] },
    { key: 'HTML5', keywords: ['html', 'html5'] },
    { key: 'CSS3', keywords: ['css', 'css3'] },
    { key: 'CI/CD', keywords: ['ci/cd', 'github actions', 'jenkins'] },
    { key: 'Git', keywords: ['git'] },
    { key: 'GitHub', keywords: ['github'] },
    { key: 'Django', keywords: ['django'] },
    { key: 'REST APIs', keywords: ['rest api', 'restful api', 'rest apis'] },
    { key: 'Data Structures', keywords: ['data structures', 'dsa'] },
    { key: 'Algorithms', keywords: ['algorithms'] }
  ];

  techMap.forEach(item => {
    for (const kw of item.keywords) {
      const pattern = new RegExp(`\\b${kw}\\b`, 'i');
      if (pattern.test(text)) {
        result.skills.push(item.key);
        break;
      }
    }
  });

  return result;
}

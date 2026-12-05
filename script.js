/* ==========================================================
   ZAKARIA QASSIFI — portfolio scripts
   theme, modal, zexter chat, particles, reveal
   ========================================================== */

'use strict';

let lightModeActive = true;

function isLightMode() {
  return lightModeActive;
}

/* ---------- THEME ---------- */
(() => {
  const toggle = document.getElementById('checkbox');
  const root = document.documentElement;

  const apply = (light) => {
    lightModeActive = light;
    root.classList.toggle('light-mode', light);
    document.body.classList.toggle('light-mode', light);
    try {
      localStorage.setItem('theme', light ? 'light' : 'dark');
    } catch (_) {
      /* ignore storage errors */
    }
  };

  let saved = null;
  try {
    saved = localStorage.getItem('theme');
  } catch (_) {
    /* ignore storage errors */
  }
  const initial = saved ? saved === 'light' : true;

  apply(initial);
  if (!toggle) return;
  toggle.checked = initial;

  toggle.addEventListener('change', () => {
    apply(toggle.checked);
    window.buildThemePalette?.();
    window.updateHeroFieldTheme?.();
  });
})();

/* ---------- CV MODAL ---------- */
let cvModalOpener = null;

function openCVModal(opener) {
  const modal = document.getElementById('cvModal');
  if (!modal) return;
  cvModalOpener = opener || document.activeElement;
  modal.classList.add('active');
  const close = modal.querySelector('.modal-close');
  if (close) close.focus();
}

function closeCVModal() {
  const modal = document.getElementById('cvModal');
  if (!modal) return;
  modal.classList.remove('active');
  if (cvModalOpener instanceof HTMLElement) cvModalOpener.focus();
  cvModalOpener = null;
}

(() => {
  const modal = document.getElementById('cvModal');
  if (!modal) return;
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCVModal();
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closeCVModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = modal.querySelectorAll('button, a[href]');
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();

/* ---------- ZEXTER CHAT 2.0 ---------- */
const ZEXTER_PROFILE = {
  email: 'zakariaqassifi10@gmail.com',
  phone: '+212 633-008210',
  phoneRaw: '+212633008210',
  github: 'https://github.com/ZakariaQassifi',
  linkedin: 'https://www.linkedin.com/in/zakaria-qassifi-87874b286/',
  cvUrl: 'https://drive.google.com/file/d/1d2JrkwEzrgoBTX2S1y0DBKIte9YKmWaO/view?usp=drive_link',
  todoDemo: 'https://zakariaqassifi.github.io/My-To-Do-List/'
};

const ZEXTER_STORAGE_KEY = 'zexter_chat_v1';

const ZEXTER_ACTIONS = {
  copy_email: { id: 'copy_email', type: 'copy', label: 'Copy Email', value: ZEXTER_PROFILE.email, accent: true },
  mailto: { id: 'mailto', type: 'link', label: 'Open Mail App ↗', href: `mailto:${ZEXTER_PROFILE.email}?subject=Portfolio%20Inquiry` },
  copy_phone: { id: 'copy_phone', type: 'copy', label: 'Copy Phone', value: ZEXTER_PROFILE.phoneRaw },
  call_phone: { id: 'call_phone', type: 'link', label: 'Call Zakaria', href: `tel:${ZEXTER_PROFILE.phoneRaw}` },
  github: { id: 'github', type: 'link', label: 'GitHub ↗', href: ZEXTER_PROFILE.github, external: true },
  linkedin: { id: 'linkedin', type: 'link', label: 'LinkedIn ↗', href: ZEXTER_PROFILE.linkedin, external: true },
  view_cv: { id: 'view_cv', type: 'modal', label: 'Preview CV', accent: true },
  download_cv: { id: 'download_cv', type: 'link', label: 'Download CV PDF ↗', href: ZEXTER_PROFILE.cvUrl, external: true },
  todo_demo: { id: 'todo_demo', type: 'link', label: 'To-Do Live Demo ↗', href: ZEXTER_PROFILE.todoDemo, external: true },
  jump_projects: { id: 'jump_projects', type: 'jump', label: 'Jump to Projects ↓', target: '#projects' },
  jump_skills: { id: 'jump_skills', type: 'jump', label: 'Jump to Skills ↓', target: '#skills' },
  jump_experience: { id: 'jump_experience', type: 'jump', label: 'Jump to Experience ↓', target: '#experience' },
  jump_about: { id: 'jump_about', type: 'jump', label: 'Academic Profile ↓', target: '#about' }
};

const DEFAULT_SUGGESTIONS = [
  'What has he built?',
  'Skills & AI stack',
  'Is he open to work?',
  'Show his CV',
  'How can I reach him?'
];

const zexterState = (() => {
  const empty = { messages: [], lastIntent: null, lastEntity: null, lastVariant: {} };
  try {
    const raw = sessionStorage.getItem(ZEXTER_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages.slice(-16) : [],
      lastIntent: parsed.lastIntent || null,
      lastEntity: parsed.lastEntity || null,
      lastVariant: parsed.lastVariant && typeof parsed.lastVariant === 'object' ? parsed.lastVariant : {}
    };
  } catch (_) {
    return empty;
  }
})();

function saveZexterState() {
  try {
    sessionStorage.setItem(ZEXTER_STORAGE_KEY, JSON.stringify({
      messages: zexterState.messages.slice(-16),
      lastIntent: zexterState.lastIntent,
      lastEntity: zexterState.lastEntity,
      lastVariant: zexterState.lastVariant
    }));
  } catch (_) {
    /* ignore storage errors */
  }
}

function normalizeQuery(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/c\+\+/g, 'cpp')
    .replace(/[^a-z0-9\s+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectLanguage(norm) {
  const frWords = new Set(['bonjour', 'salut', 'coucou', 'merci', 'competences', 'competence', 'projet', 'projets', 'etude', 'etudes', 'parcours', 'disponible', 'dispo', 'stage', 'travail', 'contacter', 'telecharger', 'quel', 'quels', 'quelle', 'parle', 'aide']);
  const darijaWords = new Set(['salam', 'slm', 'labas', 'bikhir', 'khoya', 'khouya', 'chkon', 'shkon', 'fin', 'khedma', 'khdma', 'shokran', 'chokran', 'chhal', 'kifach', 'ach', 'ash', 'kaydir', 'kayqra', 'mcharia', 'zid', 'chrah', 'mzyan', 'marhba', 'twasel', 'nimero', 'wach', 'wash']);

  const words = norm ? norm.split(' ') : [];
  let frScore = 0;
  let daScore = 0;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (frWords.has(w)) frScore++;
    if (darijaWords.has(w)) daScore++;
  }
  if (norm.includes('qui est') || norm.includes('ca va') || norm.includes('plus d')) frScore++;

  if (daScore > frScore && daScore > 0) return 'darija';
  if (frScore > 0) return 'fr';
  return 'en';
}

function editDistance(a, b, maxDist) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  const prev = new Array(lb + 1);
  const curr = new Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let j = 0; j <= lb; j++) prev[j] = curr[j];
  }
  return prev[lb];
}

function pickVariant(key, pool) {
  if (!pool || pool.length === 0) return '';
  if (pool.length === 1) return pool[0];
  const prev = zexterState.lastVariant[key];
  let idx = Math.floor(Math.random() * pool.length);
  if (idx === prev) idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  zexterState.lastVariant[key] = idx;
  return pool[idx];
}

const ZEXTER_INTENTS = [
  {
    id: 'greeting',
    threshold: 2,
    phrases: ['good morning', 'good evening', 'ca va', 'sava', 'how are you', 'ahlan', 'marhba'],
    keywords: ['hello', 'hi', 'hey', 'yo', 'hola', 'salam', 'slm', 'labas', 'bonjour', 'salut', 'coucou', 'bikhir'],
    suggestions: ['What has he built?', 'Skills & AI stack', 'Open to work?', 'Download CV'],
    respond: (lang) => {
      if (lang === 'darija') {
        return {
          text: pickVariant('greet_da', [
            "Wa alaykum salam! Labas bikhir — ana Zexter, l-assistant dyal Zakaria. Bghiti t3ref 3la l-projects, skills, wla kifach t-tawasel m3ah?",
            "Salam khoya! Marhba bik f terminal dyal Zakaria. Sawelni 3la ay haja: CV, Python/C++, AI, wla contact.",
            "Ahlan! Zexter hna o ready. Chno bghiti t-chouf l-youm?"
          ])
        };
      }
      if (lang === 'fr') {
        return {
          text: pickVariant('greet_fr', [
            "Salut ! Ici Zexter, l'assistant terminal de Zakaria. Envie d'explorer ses projets, sa stack ou son CV ?",
            "Bonjour ! Bienvenue sur le portfolio de Zakaria Qassifi. Je peux vous guider vers ses projets, compétences IA ou contacts.",
            "Coucou ! Zexter au rapport. Posez-moi une question sur le parcours ou les réalisations de Zakaria."
          ])
        };
      }
      return {
        text: pickVariant('greet_en', [
          "Hey! Zexter online. Ask me about Zakaria's engineering builds, AI & OOP stack, or grab his CV.",
          "Hello there — welcome to Zakaria's terminal. Want to inspect his projects, skills, or reach out directly?",
          "Hi! I'm Zexter. Fast answers on Zakaria's code, education, club leadership, and availability — fire away.",
          "Yo! Terminal's warm and ready. What would you like to know about Zakaria Qassifi?"
        ])
      };
    }
  },
  {
    id: 'bot_identity',
    threshold: 3,
    phrases: ['who are you', 'what are you', 'are you ai', 'are you a bot', 'qui es tu', 'chkon nta', 'shkon nta', 't es qui'],
    keywords: ['zexter', 'bot', 'chatbot', 'assistant', 'chatgpt', 'gpt', 'llm'],
    suggestions: ['Who is Zakaria?', 'What has he built?', 'Help / commands'],
    respond: () => ({
      text: pickVariant('bot_id', [
        "I'm Zexter — a lightweight, zero-latency terminal assistant built in vanilla JS specifically for Zakaria's portfolio.",
        "Name's Zexter. No bloated external APIs — just fast local intent matching, conversation memory, and direct shortcuts to Zakaria's work.",
        "I'm Zakaria's digital co-pilot. Think of me as `neofetch`, except I answer questions and hand you one-click contact links."
      ]),
      actions: ['jump_projects', 'copy_email']
    })
  },
  {
    id: 'about',
    threshold: 2,
    phrases: ['who is zakaria', 'about zakaria', 'tell me about him', 'qui est zakaria', 'chkon zakaria', 'about him'],
    keywords: ['zakaria', 'qassifi', 'bio', 'profile', 'background', 'khouribga', 'morocco', 'maroc'],
    actions: ['jump_about', 'view_cv', 'linkedin'],
    suggestions: ['Tell me more', 'His education', 'Skills & AI stack', 'Open to work?'],
    respond: (lang) => {
      if (lang === 'fr') {
        return {
          text: pickVariant('about_fr', [
            "Zakaria Qassifi est étudiant en Génie Informatique & Intelligence Artificielle à Khouribga, passionné par l'architecture orientée objet et le génie logiciel.",
            "Basé à Khouribga, Zakaria combine une formation en CS & IA avec un leadership actif dans la tech étudiante (Vice-Président du club Al Khawarizmi)."
          ])
        };
      }
      if (lang === 'darija') {
        return {
          text: pickVariant('about_da', [
            "Zakaria Qassifi student dyal Génie Informatique w AI f Khouribga. Kay-bni software b Python, C++, JS w kay-dir leadership f club Al Khawarizmi.",
            "Zakaria engineer-in-the-making mn Khouribga: mhtem b OOP, AI systems, w practical terminal-native tools."
          ])
        };
      }
      return {
        text: pickVariant('about_en', [
          "Zakaria Qassifi is a Computer Engineering & AI student in Khouribga, Morocco — focused on OOP architecture and practical, terminal-native software.",
          "He's an aspiring software & AI engineer studying Génie Informatique & IA in Khouribga, who also serves as Vice-President of the Al Khawarizmi IT & Robotics Club.",
          "In short: clean C++/Python/JS engineering, strong math & physics roots, and hands-on hackathon leadership. And yes — he's open to work."
        ])
      };
    }
  },
  {
    id: 'availability',
    threshold: 2,
    phrases: ['open to work', 'for hire', 'looking for', 'available for', 'work with', 'recrutement', 'cherches un stage', 'wach khdam'],
    keywords: ['hire', 'hiring', 'available', 'availability', 'job', 'internship', 'intern', 'stage', 'freelance', 'recruit', 'recruiter', 'opportunity', 'dispo', 'disponible', 'khedma', 'khdma', 'work', 'collaborate'],
    actions: ['copy_email', 'mailto', 'view_cv', 'linkedin'],
    suggestions: ['View CV', 'What has he built?', 'Skills & AI stack'],
    respond: (lang) => {
      if (lang === 'fr') {
        return {
          text: pickVariant('avail_fr', [
            "Oui ! Zakaria est actuellement ouvert aux opportunités (stages, projets freelance ou collaborations en génie logiciel & IA).",
            "Tout à fait disponible pour échanger sur un stage, un poste junior ou une collaboration technique. Le plus rapide : email direct ou LinkedIn."
          ])
        };
      }
      if (lang === 'darija') {
        return {
          text: pickVariant('avail_da', [
            "Ah, Zakaria actuellement Open to Work! Msta3ed l-stages, freelance, wla collaboration f software & AI.",
            "Oui khoya, kay-qaleb 3la opportunités mzyanin (internships / dev / AI). Tqdar t-copyi l-email dyalo wla t-chouf CV."
          ])
        };
      }
      return {
        text: pickVariant('avail_en', [
          "Yes — Zakaria is currently Open to Work! He's keen on software engineering internships, AI/ML collaborations, and challenging freelance builds.",
          "Status: `OPEN_TO_WORK = true`. Whether it's an internship, junior engineering role, or a technical project, he responds quickly via email or LinkedIn.",
          "He's actively open to opportunities right now. Grab his CV for a quick overview or shoot him a direct message below."
        ])
      };
    }
  },
  {
    id: 'projects',
    threshold: 2,
    phrases: ['what has he built', 'his projects', 'engineering works', 'show projects', 'tell me about his work'],
    keywords: ['project', 'projects', 'projets', 'projet', 'portfolio', 'built', 'build', 'work', 'works', 'apps', 'software', 'mcharia', 'demo', 'hotel', 'scheduler', 'planning', 'planner', 'todo'],
    actions: ['jump_projects', 'github', 'todo_demo'],
    suggestions: ['Tell me about Hotel App', 'Tell me about Smart Planner', 'Skills & AI stack', 'Tell me more'],
    respond: (lang, ctx) => {
      if (ctx.entity === 'hotel') {
        return {
          entity: 'hotel',
          text: pickVariant('proj_hotel', [
            "The Hotel Management App (`hotel_app.py`) is built in Python to streamline room availability tracking, guest bookings, and structured customer databases.",
            "Written in Python, `hotel_app.py` handles end-to-end hotel operations — from checking room inventory to managing guest reservations cleanly."
          ]),
          actions: ['jump_projects', 'github']
        };
      }
      if (ctx.entity === 'scheduler') {
        return {
          entity: 'scheduler',
          text: pickVariant('proj_sched', [
            "Smart Planning Assistant (`smart_scheduler.cpp`) is a C++ & Qt application using custom scheduling algorithms and OOP design to prioritize daily tasks.",
            "Built with C++, Qt, and algorithmic task-prioritization logic, `smart_scheduler.cpp` turns messy to-dos into an optimized workflow."
          ]),
          actions: ['jump_projects', 'github']
        };
      }
      if (ctx.entity === 'todo') {
        return {
          entity: 'todo',
          text: pickVariant('proj_todo', [
            "My To-Do List Web App (`todo_app.js`) is a fast, zero-bloat task organizer built in vanilla HTML, CSS, and JavaScript — and there's a live demo you can try right now.",
            "`todo_app.js` keeps daily task tracking frictionless in plain JS/HTML/CSS. You can test the live deployment directly."
          ]),
          actions: ['todo_demo', 'jump_projects']
        };
      }

      const intro = lang === 'fr'
        ? pickVariant('proj_fr', [
            "Voici les réalisations phares de Zakaria (entre Python, C++/Qt et Web) :",
            "Côté code, Zakaria a conçu plusieurs applications concrètes :"
          ])
        : lang === 'darija'
          ? pickVariant('proj_da', [
              "Hado homa aham l-projects li bna Zakaria b Python, C++, w JS :",
              "Chouf l-engineering works dyal Zakaria :"
            ])
          : pickVariant('proj_en', [
              "Here's what Zakaria has shipped across Python, C++/Qt, and the web:",
              "Zakaria focuses on practical software builds — from desktop schedulers to web apps:",
              "Four standout builds in his `./projects/` directory right now:"
            ]);

      return {
        text: intro,
        bullets: [
          'Hotel Management App (Python) — room availability, bookings & customer DBs',
          'Smart Planning Assistant (C++ / Qt) — OOP task prioritization & algorithms',
          'My To-Do List Web App (HTML/CSS/JS) — fast daily organizer with live demo',
          'This Neo-Brutalist Portfolio — zero-framework vanilla HTML/CSS/JS'
        ]
      };
    }
  },
  {
    id: 'skills',
    threshold: 2,
    phrases: ['tech stack', 'programming languages', 'what does he know', 'what can he code', 'ach kay3ref'],
    keywords: ['skill', 'skills', 'stack', 'tech', 'technologies', 'language', 'languages', 'python', 'cpp', 'javascript', 'js', 'html', 'css', 'qt', 'sql', 'database', 'databases', 'oop', 'algorithm', 'algorithms', 'ai', 'artificial', 'intelligence', 'competences', 'techno', 'vscode', 'canva', 'arabic', 'french', 'english'],
    actions: ['jump_skills', 'jump_projects', 'github'],
    suggestions: ['Tell me more', 'What has he built?', 'His education'],
    respond: (lang, ctx) => {
      if (ctx.entity === 'ai') {
        return {
          entity: 'ai',
          text: pickVariant('skills_ai', [
            "AI is Zakaria's core academic track (Licence en Génie Informatique et Intelligence Artificielle). He pairs algorithmic problem-solving and Python with solid mathematical foundations.",
            "He studies AI & Computer Engineering at FP Khouribga, focusing on algorithms, data structures, database design, and Python-driven intelligent systems."
          ])
        };
      }
      if (ctx.entity === 'cpp') {
        return {
          entity: 'cpp',
          text: pickVariant('skills_cpp', [
            "C & C++ are central to Zakaria's engineering foundation — he's used C++ with Qt and strict OOP principles to build his Smart Planning Assistant.",
            "He writes C and C++ for performance-minded OOP architecture and algorithmic tasks, including Qt desktop tooling."
          ])
        };
      }
      if (ctx.entity === 'python') {
        return {
          entity: 'python',
          text: pickVariant('skills_py', [
            "Python is one of Zakaria's go-to languages for software builds (like his Hotel Management App) and AI/algorithmic coursework.",
            "He uses Python for backend/data logic, database workflows, and AI engineering coursework."
          ])
        };
      }

      const intro = lang === 'fr'
        ? pickVariant('skills_fr', [
            "La stack technique de Zakaria allie bas niveau, IA et web :",
            "Côté compétences techniques et langues parlées :"
          ])
        : lang === 'darija'
          ? pickVariant('skills_da', [
              "Stack dyal Zakaria mjam3a bin systems, AI, w web :",
              "L-skills w l-lughat li kay-tkellem bihom Zakaria :"
            ])
          : pickVariant('skills_en', [
              "Running `neofetch --skills` — here's Zakaria's technical toolkit:",
              "His stack spans systems programming, OOP software architecture, and modern web fundamentals:",
              "Core capabilities across code, CS theory, and spoken languages:"
            ]);

      return {
        text: intro,
        bullets: [
          'Languages: C, C++, Python, JavaScript, HTML/CSS',
          'CS & Concepts: Artificial Intelligence, Algorithms, OOP Paradigm, Qt, SQL',
          'Tooling: GitHub, VS Code, Canva',
          'Spoken: Arabic, English, French'
        ]
      };
    }
  },
  {
    id: 'experience',
    threshold: 2,
    phrases: ['activities and roles', 'club leadership', 'work experience', 'social media', 'head of media', 'graphic design', 'presentation decks', 'responsable media'],
    keywords: ['experience', 'experiences', 'role', 'roles', 'club', 'alkhawarizmi', 'khawarizmi', 'robotics', 'president', 'vice', 'hackathon', 'vibe', 'organizer', 'leadership', 'workshop', 'workshops', 'events', 'designer', 'design', 'graphic', 'branding', 'media', 'affiche', 'affiches', 'poster', 'posters', 'rollup', 'rollups', 'banner', 'banners', 'xbanner', 'deck', 'decks', 'slides', 'presentation', 'social', 'responsable'],
    actions: ['jump_experience', 'linkedin'],
    suggestions: ['Tell me more', 'What has he built?', 'Open to work?'],
    respond: (lang) => {
      const intro = lang === 'fr'
        ? pickVariant('exp_fr', [
            "Zakaria s'investit activement dans l'écosystème tech étudiant :",
            "En dehors des cours, il pilote des événements, le design média et des ateliers tech :"
          ])
        : pickVariant('exp_en', [
            "Zakaria is active both behind the keyboard and leading campus tech communities:",
            "Here's his leadership, media design, and event-organizing track record (`roles.log`):",
            "Beyond coursework, he leads club strategy, graphic design & media, and hackathons:"
          ]);
      return {
        text: intro,
        bullets: [
          'Vice-Président — Al Khawarizmi IT & Robotics Club (tech/robotics workshops, partnerships, hackathons)',
          'Designer & Head of Media — Al Khawarizmi IT & Robotics Club (2025–2026: graphic design, social media posts, posters, roll-ups, X-banners & workshop presentation decks)',
          'Organizer & Event Facilitator — Hackathon Vibe Coding 2026 (public comms, sponsorships, academic partnerships)'
        ]
      };
    }
  },
  {
    id: 'education',
    threshold: 2,
    phrases: ['where does he study', 'academic profile', 'fin kayqra', 'ou etudie'],
    keywords: ['education', 'study', 'studies', 'degree', 'university', 'faculte', 'polydisciplinaire', 'licence', 'bac', 'baccalaureat', 'physics', 'physiques', 'school', 'diplome', 'qraya', 'academic'],
    actions: ['jump_about', 'view_cv'],
    suggestions: ['Tell me more', 'Skills & AI stack', 'What has he built?'],
    respond: (lang) => {
      const intro = lang === 'fr'
        ? pickVariant('edu_fr', [
            "Parcours académique de Zakaria à Khouribga :",
            "Côté études supérieures :"
          ])
        : lang === 'darija'
          ? pickVariant('edu_da', [
              "Zakaria kay-qra f Faculté Polydisciplinaire de Khouribga :",
              "L-parcours scolaire dyalo :"
            ])
          : pickVariant('edu_en', [
              "Reading `education.md` — Zakaria's academic path:",
              "His CS & AI degree builds on a Physical Sciences foundation:",
              "Here is his academic background in Khouribga:"
            ]);
      return {
        text: intro,
        bullets: [
          'Licence en Génie Informatique et Intelligence Artificielle — Faculté Polydisciplinaire de Khouribga (2023 – Present)',
          'Baccalauréat Sciences Physiques (2022 – 2023) — math, physics & analytical logic'
        ]
      };
    }
  },
  {
    id: 'cv',
    threshold: 2,
    phrases: ['download cv', 'view cv', 'get resume', 'telecharger cv'],
    keywords: ['cv', 'resume', 'curriculum', 'vitae', 'pdf', 'telecharger'],
    actions: ['view_cv', 'download_cv', 'copy_email'],
    suggestions: ['What has he built?', 'Open to work?', 'Skills & AI stack'],
    respond: (lang) => ({
      text: lang === 'fr'
        ? pickVariant('cv_fr', [
            "Vous pouvez prévisualiser son CV directement ici ou télécharger le PDF sur Google Drive :",
            "Voici les raccourcis pour consulter ou télécharger le CV de Zakaria :"
          ])
        : pickVariant('cv_en', [
            "You can open the quick CV preview modal right here or jump straight to the PDF on Google Drive:",
            "Ready whenever you are — preview Zakaria's CV in-page or download the full PDF:",
            "One click away: pop open the CV modal or download the PDF directly."
          ])
    })
  },
  {
    id: 'email',
    threshold: 2,
    phrases: ['send email', 'email address', 'mail him'],
    keywords: ['email', 'mail', 'gmail', 'e-mail', 'inbox'],
    actions: ['copy_email', 'mailto'],
    suggestions: ['Copy phone number', 'LinkedIn profile', 'Open to work?'],
    respond: (lang) => ({
      text: lang === 'fr'
        ? pickVariant('email_fr', [
            `L'email direct de Zakaria est ${ZEXTER_PROFILE.email}. Copiez-le en un clic ou ouvrez votre messagerie :`,
            `Vous pouvez lui écrire à ${ZEXTER_PROFILE.email} :`
          ])
        : pickVariant('email_en', [
            `Zakaria's inbox is ${ZEXTER_PROFILE.email}. Copy it in one click or launch your mail client:`,
            `Best email to reach him: ${ZEXTER_PROFILE.email} — grab it cleanly below:`,
            `Drop him a line at ${ZEXTER_PROFILE.email}. Use the chips below to copy or compose right away:`
          ])
    })
  },
  {
    id: 'phone',
    threshold: 2,
    phrases: ['phone number', 'call him', 'whats his number'],
    keywords: ['phone', 'call', 'number', 'tel', 'telephone', 'whatsapp', 'mobile', 'numero', 'nimero'],
    actions: ['copy_phone', 'call_phone', 'copy_email'],
    suggestions: ['Copy email instead', 'LinkedIn profile'],
    respond: () => ({
      text: pickVariant('phone_en', [
        `You can call or reach Zakaria at ${ZEXTER_PROFILE.phone}:`,
        `His direct phone number is ${ZEXTER_PROFILE.phone}. Copy it or dial straight from here:`,
        `Phone line: ${ZEXTER_PROFILE.phone} — quick actions below:`
      ])
    })
  },
  {
    id: 'github',
    threshold: 2,
    phrases: ['source code', 'git profile', 'github repos'],
    keywords: ['github', 'git', 'repo', 'repos', 'repository', 'codebase'],
    actions: ['github', 'jump_projects', 'todo_demo'],
    suggestions: ['What has he built?', 'LinkedIn profile', 'Skills & AI stack'],
    respond: () => ({
      text: pickVariant('gh_en', [
        "Zakaria's repositories live at github.com/ZakariaQassifi — check out his code or inspect his featured projects here:",
        "Inspect his commits and builds on GitHub (`ZakariaQassifi`):",
        "All source code and live web builds are hosted under github.com/ZakariaQassifi."
      ])
    })
  },
  {
    id: 'linkedin',
    threshold: 2,
    phrases: ['linkedin profile', 'connect on linkedin'],
    keywords: ['linkedin', 'network', 'connect'],
    actions: ['linkedin', 'view_cv', 'copy_email'],
    suggestions: ['Open to work?', 'GitHub profile', 'Email Zakaria'],
    respond: () => ({
      text: pickVariant('li_en', [
        "Connect with Zakaria Qassifi on LinkedIn for updates on his engineering studies, club work, and projects:",
        "Here's a direct link to his LinkedIn profile — feel free to send a connection request:"
      ])
    })
  },
  {
    id: 'contact',
    threshold: 2.2,
    phrases: ['how can i reach him', 'reach him', 'reach out', 'contact him', 'get in touch', 'talk to him', 'contact info', 'kifach ntwasel', 'comment contacter'],
    keywords: ['contact', 'reach', 'message', 'socials', 'links', 'twasel', 'contacter'],
    actions: ['copy_email', 'mailto', 'copy_phone', 'linkedin', 'github'],
    suggestions: ['Show his CV', 'Open to work?', 'What has he built?'],
    respond: (lang) => ({
      text: lang === 'fr'
        ? pickVariant('contact_fr', [
            "Voici tous les moyens rapides pour joindre Zakaria :",
            "Vous pouvez contacter Zakaria directement par email, téléphone ou LinkedIn :"
          ])
        : lang === 'darija'
          ? pickVariant('contact_da', [
              "Hado homa toroq bach t-tawasel m3a Zakaria b zerba :",
              "Tqdar t-copyi l-email wla t-3ayet l-Zakaria mn hna :"
            ])
          : pickVariant('contact_en', [
              "Here are the fastest ways to reach Zakaria — email is usually quickest:",
              "All direct channels open: copy his email, call, or connect on LinkedIn/GitHub:",
              "Pick your preferred channel to connect with Zakaria:"
            ]),
      bullets: [
        `Email: ${ZEXTER_PROFILE.email}`,
        `Phone: ${ZEXTER_PROFILE.phone}`,
        'GitHub: github.com/ZakariaQassifi',
        'LinkedIn: Zakaria Qassifi'
      ]
    })
  },
  {
    id: 'thanks',
    threshold: 2,
    phrases: ['thank you', 'thanks a lot', 'merci beaucoup', 'yaatik saha', 'barak allah'],
    keywords: ['thanks', 'thank', 'thx', 'ty', 'merci', 'shokran', 'chokran', 'awesome', 'cool', 'great', 'nice'],
    suggestions: ['Download CV', 'What has he built?', 'Copy Email'],
    respond: (lang) => ({
      text: lang === 'fr'
        ? pickVariant('thx_fr', [
            "Avec plaisir ! N'hésitez pas si vous voulez jeter un œil à ses projets ou à son CV.",
            "De rien ! Je reste dans le terminal si vous avez d'autres questions."
          ])
        : lang === 'darija'
          ? pickVariant('thx_da', [
              "Marhba khoya! Ila bghiti chi haja okhra 3la Zakaria ana hna.",
              "B-kol farah! Swel f ay waqt."
            ])
          : pickVariant('thx_en', [
            "Anytime! Let me know if you want to explore Zakaria's projects or grab his CV.",
            "Glad that helped. I'm parked in this terminal whenever you need anything else!",
            "You got it! Feel free to copy his email or check out the live To-Do demo before you head out."
          ])
    })
  },
  {
    id: 'help',
    threshold: 2,
    phrases: ['what can you do', 'show commands', 'ach tqdar dir'],
    keywords: ['help', 'commands', 'command', 'menu', 'options', 'aide', 'ls', 'man'],
    suggestions: ['What has he built?', 'Skills & AI stack', 'Experience & Club', 'Education', 'Download CV'],
    respond: () => ({
      text: pickVariant('help_en', [
        "Available query topics (EN / FR / Darija supported):",
        "Here's what you can ask `zexter@ai` right now:"
      ]),
      bullets: [
        'Projects — Hotel App, Smart Planner (C++/Qt), To-Do App, Portfolio',
        'Skills — C, C++, Python, JS, AI, Algorithms, OOP, SQL',
        'Background — Education at FP Khouribga, Al Khawarizmi Club, Hackathon 2026',
        'Reach Out — Email, Phone, LinkedIn, GitHub, CV & Availability',
        'Tip: Ask follow-ups like "tell me more", or type `clear` to reset chat'
      ]
    })
  }
];

function extractEntity(norm) {
  if (/\b(hotel|room|booking|hospitality)\b/.test(norm)) return 'hotel';
  if (/\b(scheduler|planning|planner|smart|qt)\b/.test(norm)) return 'scheduler';
  if (/\b(todo|to do|task|tasks|demo)\b/.test(norm)) return 'todo';
  if (/\b(cpp|c\+\+)\b/.test(norm)) return 'cpp';
  if (/\b(python|py)\b/.test(norm)) return 'python';
  if (/\b(ai|artificial intelligence|intelligence artificielle|ml)\b/.test(norm)) return 'ai';
  return null;
}

function isFollowupMore(norm) {
  return /\b(more|details|elaborate|explain|continue|deep dive|plus|suite|zid|chrah|ktar|more about|tell me more|about that|that one)\b/.test(norm);
}

function buildFollowupResponse(lastIntent, lastEntity, lang) {
  if (lastEntity === 'hotel' || lastIntent === 'projects') {
    if (lastEntity === 'hotel') {
      return {
        intentId: 'projects',
        entity: 'hotel',
        text: "Diving deeper into `hotel_app.py`: Zakaria designed it around clean relational data models to track room states (available/booked), guest records, and reservation workflows without manual spreadsheet friction.",
        actions: ['jump_projects', 'github'],
        suggestions: ['Tell me about Smart Planner', 'Skills & AI stack', 'Open to work?']
      };
    }
    if (lastEntity === 'scheduler') {
      return {
        intentId: 'projects',
        entity: 'scheduler',
        text: "Under the hood of `smart_scheduler.cpp`: it applies OOP class hierarchies, priority-based scheduling algorithms, and a Qt interface to sort competing deadlines into an actionable plan.",
        actions: ['jump_projects', 'github'],
        suggestions: ['Tell me about Hotel App', 'Try To-Do Live Demo', 'Skills & AI stack']
      };
    }
    return {
      intentId: 'projects',
      text: "Two engineering highlights worth noting: `smart_scheduler.cpp` showcases Zakaria's C++/Qt & OOP architecture for priority scheduling, while `hotel_app.py` focuses on Python database workflows. You can also test `todo_app.js` live right in your browser.",
      actions: ['todo_demo', 'github', 'jump_projects'],
      suggestions: ['Tell me about Smart Planner', 'Skills & AI stack', 'Download CV']
    };
  }
  if (lastIntent === 'skills') {
    return {
      intentId: 'skills',
      text: "Beyond syntax, Zakaria emphasizes clean object-oriented architecture, algorithmic problem solving, and terminal-native tooling. He's also trilingual (Arabic, English, French), which helps in cross-team collaboration and technical docs.",
      actions: ['jump_skills', 'jump_projects'],
      suggestions: ['What has he built?', 'His education', 'Open to work?']
    };
  }
  if (lastIntent === 'experience') {
    return {
      intentId: 'experience',
      text: "At Al Khawarizmi IT & Robotics Club, Zakaria serves as both Vice-Président and Designer & Head of Media (2025–2026) — leading visual communication, promotional posters, roll-ups, X-banners, social media campaigns, and presentation decks for beginner programming & technical workshops — alongside co-organizing Hackathon Vibe Coding 2026.",
      actions: ['jump_experience', 'linkedin'],
      suggestions: ['What has he built?', 'Open to work?', 'Download CV']
    };
  }
  if (lastIntent === 'education') {
    return {
      intentId: 'education',
      text: "Starting from a Physical Sciences Baccalauréat (2022–2023), Zakaria entered the Licence en Génie Informatique & Intelligence Artificielle at Faculté Polydisciplinaire de Khouribga in 2023 — combining math rigor with AI systems and database engineering.",
      actions: ['jump_about', 'view_cv'],
      suggestions: ['Skills & AI stack', 'What has he built?', 'Experience & Club']
    };
  }
  if (lastIntent === 'about' || lastIntent === 'availability' || lastIntent === 'contact') {
    return {
      intentId: 'contact',
      text: lang === 'fr'
        ? "Le plus direct pour avancer : téléchargez son CV ou envoyez-lui un email — il répond rapidement."
        : "Best next step if you're looking to collaborate or hire: check his CV preview or send a quick email directly.",
      actions: ['view_cv', 'copy_email', 'mailto', 'linkedin'],
      suggestions: ['What has he built?', 'Skills & AI stack']
    };
  }
  return null;
}

function scoreIntent(intent, norm, tokens) {
  let score = 0;
  for (let i = 0; i < intent.phrases.length; i++) {
    if (norm.includes(intent.phrases[i])) score += 4;
  }
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    let bestWord = 0;
    for (let j = 0; j < intent.keywords.length; j++) {
      const kw = intent.keywords[j];
      if (tok === kw) {
        bestWord = 3;
        break;
      }
      if (tok.length >= 4 && kw.length >= 4) {
        const maxD = tok.length >= 7 && kw.length >= 7 ? 2 : 1;
        if (editDistance(tok, kw, maxD) <= maxD) {
          bestWord = Math.max(bestWord, 2);
        }
      }
    }
    score += bestWord;
  }
  return score;
}

function zexterGenerateReply(rawMessage) {
  const norm = normalizeQuery(rawMessage);
  if (norm === 'clear' || norm === 'reset' || norm === 'cls') {
    return { clearChat: true };
  }

  const lang = detectLanguage(norm);
  const tokens = norm ? norm.split(' ') : [];
  const entity = extractEntity(norm);

  /* Check follow-up queries ("tell me more", "details", etc.) */
  if (tokens.length <= 6 && isFollowupMore(norm) && zexterState.lastIntent) {
    const followup = buildFollowupResponse(zexterState.lastIntent, entity || zexterState.lastEntity, lang);
    if (followup) {
      zexterState.lastIntent = followup.intentId;
      if (followup.entity) zexterState.lastEntity = followup.entity;
      return followup;
    }
  }

  /* Score all intents */
  const scored = [];
  for (let i = 0; i < ZEXTER_INTENTS.length; i++) {
    const intent = ZEXTER_INTENTS[i];
    let s = scoreIntent(intent, norm, tokens);
    if (intent.id === 'projects' && (entity === 'hotel' || entity === 'scheduler' || entity === 'todo')) {
      s += 4;
    }
    if (s >= intent.threshold) {
      scored.push({ intent, score: s });
    }
  }

  /* Entity boost if user only typed e.g. "hotel" or "c++" or "python" */
  if (scored.length === 0 && entity) {
    const targetId = (entity === 'hotel' || entity === 'scheduler' || entity === 'todo') ? 'projects' : 'skills';
    const targetIntent = ZEXTER_INTENTS.find((it) => it.id === targetId);
    if (targetIntent) scored.push({ intent: targetIntent, score: 3 });
  }

  scored.sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    /* Drop standalone greeting if a substantive intent also matched */
    const substantive = scored.filter((item) => item.intent.id !== 'greeting');
    const chosen = substantive.length > 0 ? substantive.slice(0, 2) : [scored[0]];

    /* Keep strongly co-occurring second intent (score >= 2 and >= 35% of primary) */
    if (chosen.length === 2 && (chosen[1].score < 2 || chosen[1].score < chosen[0].score * 0.35)) {
      chosen.pop();
    }

    const primary = chosen[0].intent;
    const secondary = chosen[1]?.intent || null;

    const r1 = primary.respond(lang, { entity, rawMessage });
    const r2 = secondary ? secondary.respond(lang, { entity, rawMessage }) : null;

    const textParts = [];
    if (scored.some((item) => item.intent.id === 'greeting') && primary.id !== 'greeting') {
      textParts.push(lang === 'fr' ? 'Salut !' : (lang === 'darija' ? 'Salam !' : 'Hey!'));
    }
    textParts.push(r1.text);
    if (r2 && r2.text) textParts.push(r2.text);

    const bullets = [...(r1.bullets || []), ...(r2?.bullets || [])].slice(0, 6);
    const actionIds = [];
    [...(r1.actions || primary.actions || []), ...(r2?.actions || secondary?.actions || [])].forEach((aid) => {
      if (!actionIds.includes(aid) && actionIds.length < 4) actionIds.push(aid);
    });

    const suggestions = (r1.suggestions || primary.suggestions || DEFAULT_SUGGESTIONS).slice(0, 4);

    zexterState.lastIntent = primary.id;
    zexterState.lastEntity = r1.entity || entity || null;

    return {
      intentId: primary.id,
      text: textParts.join('\n\n'),
      bullets: bullets.length ? bullets : null,
      actions: actionIds,
      suggestions
    };
  }

  /* Graceful fallback with closest topic suggestions & pre-filled mailto */
  const near = ZEXTER_INTENTS
    .filter((it) => it.id !== 'greeting' && it.id !== 'thanks')
    .map((it) => ({ id: it.id, score: scoreIntent(it, norm, tokens), label: it.suggestions?.[0] }))
    .filter((x) => x.score > 0 && x.label)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.label);

  const snippet = rawMessage.length > 48 ? `${rawMessage.slice(0, 48)}…` : rawMessage;
  const fallbackMailto = {
    id: 'mailto_custom',
    type: 'link',
    label: 'Send This to Zakaria ↗',
    accent: true,
    href: `mailto:${ZEXTER_PROFILE.email}?subject=${encodeURIComponent('Message from Portfolio Visitor')}&body=${encodeURIComponent(`Hi Zakaria,\n\n${rawMessage}\n`)}`
  };

  return {
    intentId: 'fallback',
    text: lang === 'fr'
      ? `Je n'ai pas de réponse précise pour « ${snippet} », mais je peux vous renseigner sur les projets, compétences, CV ou disponibilité de Zakaria — ou lui transmettre votre message directement :`
      : lang === 'darija'
        ? `Ma 3andich jawab moudakik 3la "${snippet}", walakin nqdar n3awnek f projects, skills, CV wla t-sifet l-message dyalek directement l-Zakaria :`
        : `I don't have a built-in answer for "${snippet}" yet — I specialize in Zakaria's projects, AI/OOP stack, education, and availability. Want to send that straight to his inbox?`,
    customActions: [fallbackMailto, ZEXTER_ACTIONS.copy_email, ZEXTER_ACTIONS.view_cv],
    suggestions: near.length ? [...near, 'Help / commands', 'What has he built?'] : ['What has he built?', 'Skills & AI stack', 'Open to work?', 'Help / commands']
  };
}

function renderZexterSuggestions(items) {
  const host = document.getElementById('zexter-suggestions');
  if (!host) return;
  host.textContent = '';
  const list = items && items.length ? items : DEFAULT_SUGGESTIONS;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < list.length; i++) {
    const label = list[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chat-chip';
    btn.textContent = label;
    btn.addEventListener('click', () => {
      submitZexterQuery(label);
    });
    frag.appendChild(btn);
  }
  host.appendChild(frag);
}

function copyTextWithFeedback(text, btn) {
  const markCopied = () => {
    const orig = btn.dataset.origLabel || btn.textContent;
    btn.dataset.origLabel = orig;
    btn.textContent = 'Copied ✓';
    btn.classList.add('is-copied');
    window.clearTimeout(btn._copyTimer);
    btn._copyTimer = window.setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('is-copied');
    }, 1800);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text, markCopied));
  } else {
    fallbackCopy(text, markCopied);
  }
}

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch (_) {
    /* ignore */
  }
  document.body.removeChild(ta);
  done();
}

function createActionElement(action) {
  if (action.type === 'link') {
    const a = document.createElement('a');
    a.className = `chat-action-btn${action.accent ? ' chat-action-btn--accent' : ''}`;
    a.href = action.href;
    a.textContent = action.label;
    if (action.external) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    return a;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `chat-action-btn${action.accent ? ' chat-action-btn--accent' : ''}`;
  btn.textContent = action.label;

  if (action.type === 'copy') {
    btn.addEventListener('click', () => copyTextWithFeedback(action.value, btn));
  } else if (action.type === 'modal') {
    btn.addEventListener('click', () => openCVModal(btn));
  } else if (action.type === 'jump') {
    btn.addEventListener('click', () => {
      const target = document.querySelector(action.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  return btn;
}

function appendChatMessage(payload, kind, timeLabel) {
  const container = document.getElementById('zexter-chat');
  if (!container) return null;

  const isUser = kind === 'user';
  const bubble = document.createElement('div');
  bubble.className = `chat-message ${isUser ? 'msg-user' : 'msg-bot'}`;

  const head = document.createElement('p');
  head.className = 'msg-head';

  const prefix = document.createElement('span');
  prefix.className = isUser ? 'term-user' : 'msg-prefix';
  prefix.textContent = isUser ? 'you@guest' : 'zexter@ai';

  const time = document.createElement('span');
  time.className = 'msg-time';
  const stamp = timeLabel || `[${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]`;
  time.textContent = stamp;

  head.append(prefix, time);

  const content = document.createElement('div');
  content.className = 'msg-content';

  const textStr = typeof payload === 'string' ? payload : payload.text;
  if (textStr) {
    const p = document.createElement('p');
    p.className = 'msg-text';
    p.textContent = textStr;
    content.appendChild(p);
  }

  if (payload && typeof payload === 'object') {
    if (Array.isArray(payload.bullets) && payload.bullets.length) {
      const ul = document.createElement('ul');
      ul.className = 'msg-bullets';
      for (let i = 0; i < payload.bullets.length; i++) {
        const li = document.createElement('li');
        li.textContent = payload.bullets[i];
        ul.appendChild(li);
      }
      content.appendChild(ul);
    }

    const resolvedActions = [];
    if (Array.isArray(payload.customActions)) {
      resolvedActions.push(...payload.customActions);
    } else if (Array.isArray(payload.actions)) {
      for (let i = 0; i < payload.actions.length; i++) {
        const act = ZEXTER_ACTIONS[payload.actions[i]];
        if (act) resolvedActions.push(act);
      }
    }

    if (resolvedActions.length) {
      const bar = document.createElement('div');
      bar.className = 'chat-actions';
      for (let i = 0; i < resolvedActions.length; i++) {
        bar.appendChild(createActionElement(resolvedActions[i]));
      }
      content.appendChild(bar);
    }
  }

  bubble.append(head, content);
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
  return stamp;
}

function showTypingBubble() {
  const container = document.getElementById('zexter-chat');
  if (!container) return null;

  const bubble = document.createElement('div');
  bubble.className = 'chat-message msg-bot msg-typing';

  const head = document.createElement('p');
  head.className = 'msg-head';
  const prefix = document.createElement('span');
  prefix.className = 'msg-prefix';
  prefix.textContent = 'zexter@ai';
  const state = document.createElement('span');
  state.className = 'msg-time';
  state.textContent = '[TYPING]';
  head.append(prefix, state);

  const content = document.createElement('div');
  content.className = 'msg-content chat-typing-wrap';
  const dots = document.createElement('span');
  dots.className = 'typing-dots';
  dots.setAttribute('aria-hidden', 'true');
  dots.append(document.createElement('span'), document.createElement('span'), document.createElement('span'));
  const sr = document.createElement('span');
  sr.textContent = 'thinking...';
  content.append(dots, sr);

  bubble.append(head, content);
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
  return bubble;
}

function resetZexterChat() {
  const container = document.getElementById('zexter-chat');
  if (container) {
    while (container.children.length > 1) {
      container.removeChild(container.lastElementChild);
    }
  }
  zexterState.messages = [];
  zexterState.lastIntent = null;
  zexterState.lastEntity = null;
  saveZexterState();
  renderZexterSuggestions(DEFAULT_SUGGESTIONS);
}

let zexterPendingTimer = 0;

function submitZexterQuery(message) {
  const trimmed = message.trim();
  if (!trimmed) return;

  const userStamp = appendChatMessage(trimmed, 'user');
  const reply = zexterGenerateReply(trimmed);

  if (reply.clearChat) {
    resetZexterChat();
    appendChatMessage({
      text: 'Terminal history cleared. Ready for your next query.',
      actions: ['jump_projects', 'view_cv', 'copy_email']
    }, 'bot');
    return;
  }

  zexterState.messages.push({ kind: 'user', payload: trimmed, time: userStamp });
  saveZexterState();

  const existingTyping = document.querySelector('#zexter-chat .msg-typing');
  if (existingTyping) existingTyping.remove();
  window.clearTimeout(zexterPendingTimer);

  const typingBubble = showTypingBubble();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = reducedMotion ? 80 : Math.min(680, 300 + Math.floor((reply.text?.length || 40) * 1.1));

  zexterPendingTimer = window.setTimeout(() => {
    if (typingBubble) typingBubble.remove();
    const botStamp = appendChatMessage(reply, 'bot');
    zexterState.messages.push({ kind: 'bot', payload: reply, time: botStamp });
    saveZexterState();
    renderZexterSuggestions(reply.suggestions || DEFAULT_SUGGESTIONS);
  }, delay);
}

function handleZexterMessage(event) {
  event.preventDefault();
  const input = document.getElementById('zexter-input');
  if (!input) return;
  const message = input.value.trim();
  if (!message) return;

  input.value = '';
  input.focus();
  submitZexterQuery(message);
}

(() => {
  /* Restore short-term session history & initialize quick suggestions */
  if (zexterState.messages.length > 0) {
    for (let i = 0; i < zexterState.messages.length; i++) {
      const item = zexterState.messages[i];
      appendChatMessage(item.payload, item.kind, item.time);
    }
    const lastBot = [...zexterState.messages].reverse().find((m) => m.kind === 'bot');
    renderZexterSuggestions(lastBot?.payload?.suggestions || DEFAULT_SUGGESTIONS);
  } else {
    renderZexterSuggestions(DEFAULT_SUGGESTIONS);
  }

  const clearBtn = document.getElementById('zexter-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      resetZexterChat();
      document.getElementById('zexter-input')?.focus();
    });
  }
})();

/* ---------- SCROLL REVEAL ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

/* ---------- PARTICLE CANVAS ---------- */
(() => {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;

  /* Render background canvas at 0.5x CSS pixels (75% fewer pixels blurred/shaded) */
  const CANVAS_SCALE = 0.5;
  const isCompact = window.innerWidth < 640;
  const NUM_PARTICLES = isCompact ? 34 : 60;
  const NUM_STARS = isCompact ? 100 : 200;
  const NUM_VERSES = isCompact ? 3 : 5;
  const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789$+-*/%=<>!@#&_[]{}()|?;:πΩΣΔΦΨ".split('');

  const VERSES = [
    "Everything's gon be fin,\n i been praying all night to god",
    "Break the matrix\n ou lqa life hack",
    "la masdaq walou\n i will go again",
    "i'm not perfect\n but i'm right",
    "3endi mission, ma gha ne7bass\n til i get it done",
    "People change,\n in every way",
    "Nothing matter,\n my fate's calling",
    "manqadsh nkoun nobody else",
    "Just know it won't be over",
    "kyn zwin kyn lkhayb\n bjoujhum fin o 3arfinhum,\n lisr limn khtar binhum"
  ];

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let particles = [];
  let stars = [];
  let verses = [];
  let palette = {};
  let veilGradient = null;
  let glowSprite = null;
  let rafId = 0;

  /* Pre-rendered radial glow sprite replaces expensive per-particle ctx.shadowBlur */
  function buildGlowSprite(rgb) {
    const size = 48;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const gctx = off.getContext('2d');
    const half = size / 2;
    const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${rgb}, 0.55)`);
    grad.addColorStop(0.5, `rgba(${rgb}, 0.18)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
    return off;
  }

  function buildVeilGradient() {
    const veil = palette.veil || '18, 22, 31';
    const grad = ctx.createLinearGradient(0, 0, viewW, viewH);
    grad.addColorStop(0, `rgba(${veil}, 0.25)`);
    grad.addColorStop(0.5, `rgba(${veil}, 0.2)`);
    grad.addColorStop(1, `rgba(${veil}, 0.25)`);
    veilGradient = grad;
  }

  function buildThemePalette() {
    const light = isLightMode();
    const verseColors = light
      ? ['#2563eb', '#0891b2', '#b47c0e']
      : ['#3b82f6', '#22d3ee', '#e8c268'];
    const trailRgb = light ? '14, 157, 104' : '52, 211, 153';

    palette = {
      trailColor: `rgb(${trailRgb})`,
      verse: verseColors,
      veil: light ? '246, 243, 236' : '18, 22, 31',
      starColor: light ? '#2e3540' : '#e3e7ef',
      starAlpha: light ? 0.35 : 0.85,
      verseAlphaScale: light ? 0.6 : 1,
      drawGlow: !light
    };

    glowSprite = buildGlowSprite(trailRgb);
    buildVeilGradient();

    for (let i = 0; i < verses.length; i++) {
      verses[i].color = verseColors[Math.floor(Math.random() * verseColors.length)];
    }
  }
  window.buildThemePalette = buildThemePalette;

  function resizeCanvas() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(viewW * CANVAS_SCALE));
    canvas.height = Math.max(1, Math.floor(viewH * CANVAS_SCALE));
    ctx.setTransform(CANVAS_SCALE, 0, 0, CANVAS_SCALE, 0, 0);
    buildVeilGradient();
  }

  let resizeTicking = false;
  window.addEventListener('resize', () => {
    if (resizeTicking) return;
    resizeTicking = true;
    requestAnimationFrame(() => {
      resizeTicking = false;
      resizeCanvas();
    });
  }, { passive: true });

  class Star {
    constructor() {
      this.x = Math.random() * viewW;
      this.y = Math.random() * viewH;
      this.radius = Math.random() * 1.5;
      this.opacity = Math.random() * 0.5 + 0.3;
      this.speed = Math.random() * 0.02 + 0.01;
      this.dir = Math.random() > 0.5 ? 1 : -1;
    }
    update() {
      this.opacity += this.speed * this.dir;
      if (this.opacity >= 1) { this.opacity = 1; this.dir = -1; }
      else if (this.opacity <= 0.1) { this.opacity = 0.1; this.dir = 1; }
    }
    draw() {
      ctx.globalAlpha = this.opacity * palette.starAlpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function wrapTextLines(text, font, maxWidth) {
    ctx.font = font;
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  class Verse {
    constructor() {
      this.text = VERSES[Math.floor(Math.random() * VERSES.length)];
      this.x = Math.random() * viewW;
      this.y = Math.random() * viewH;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.opacity = 0.3;
      this.dir = Math.random() > 0.5 ? 1 : -1;
      this.size = Math.random() * 10 + 8;
      this.lineHeight = this.size * 1.4;
      this.font = `${this.size}px 'IBM Plex Mono', monospace`;
      this.lines = wrapTextLines(this.text, this.font, 350);
      this.color = palette.verse[Math.floor(Math.random() * palette.verse.length)];
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x > viewW + 100) this.x = -100;
      else if (this.x < -100) this.x = viewW + 100;
      if (this.y > viewH + 50) this.y = -50;
      else if (this.y < -50) this.y = viewH + 50;

      this.opacity += 0.005 * this.dir;
      if (this.opacity >= 0.5) this.dir = -1;
      else if (this.opacity <= 0.15) this.dir = 1;
    }
    draw() {
      ctx.font = this.font;
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.opacity * palette.verseAlphaScale;
      for (let i = 0; i < this.lines.length; i++) {
        ctx.fillText(this.lines[i], this.x, this.y + i * this.lineHeight);
      }
    }
  }

  class Particle {
    constructor() {
      this.x = Math.random() * viewW;
      this.y = Math.random() * viewH;
      this.size = Math.random() * 14 + 6;
      this.headFont = `${this.size}px 'IBM Plex Mono', monospace`;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.char = CHARS[Math.floor(Math.random() * CHARS.length)];
      this.counter = 0;
      this.interval = Math.floor(Math.random() * 20 + 10);
      this.trailLength = 12;
      this.trailX = new Float32Array(this.trailLength);
      this.trailY = new Float32Array(this.trailLength);
      this.trailCount = 0;
      this.trailHead = 0;
      this.trailFonts = Array.from(
        { length: this.trailLength },
        (_, i) => `${(this.size * i) / this.trailLength}px 'IBM Plex Mono', monospace`
      );
      this.glowRadius = (10 + (Math.random() * 0.5 + 0.5) * 5) * 1.4;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x > viewW) this.x = 0;
      else if (this.x < 0) this.x = viewW;
      if (this.y > viewH) this.y = 0;
      else if (this.y < 0) this.y = viewH;

      this.trailX[this.trailHead] = this.x;
      this.trailY[this.trailHead] = this.y;
      this.trailHead = (this.trailHead + 1) % this.trailLength;
      if (this.trailCount < this.trailLength) this.trailCount++;

      if (++this.counter >= this.interval) {
        this.char = CHARS[Math.floor(Math.random() * CHARS.length)];
        this.counter = 0;
      }
    }
    draw() {
      const count = this.trailCount;
      const start = count < this.trailLength ? 0 : this.trailHead;
      for (let i = 1; i < count; i++) {
        const idx = (start + i) % this.trailLength;
        const ratio = i / count;
        ctx.globalAlpha = ratio * this.opacity * 0.4;
        ctx.font = this.trailFonts[i];
        ctx.fillText(this.char, this.trailX[idx], this.trailY[idx]);
      }

      if (palette.drawGlow && glowSprite) {
        const r = this.glowRadius;
        ctx.globalAlpha = this.opacity;
        ctx.drawImage(glowSprite, this.x + this.size * 0.25 - r, this.y - this.size * 0.35 - r, r * 2, r * 2);
      }

      ctx.globalAlpha = this.opacity;
      ctx.font = this.headFont;
      ctx.fillText(this.char, this.x, this.y);
    }
  }

  function init() {
    buildThemePalette();
    resizeCanvas();
    particles = Array.from({ length: NUM_PARTICLES }, () => new Particle());
    stars = Array.from({ length: NUM_STARS }, () => new Star());
    verses = Array.from({ length: NUM_VERSES }, () => new Verse());
  }

  function renderFrame() {
    ctx.globalAlpha = 1;
    ctx.fillStyle = veilGradient;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.fillStyle = palette.starColor;
    for (let i = 0; i < stars.length; i++) {
      stars[i].update();
      stars[i].draw();
    }

    for (let i = 0; i < verses.length; i++) {
      verses[i].update();
      verses[i].draw();
    }

    ctx.fillStyle = palette.trailColor;
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    rafId = 0;
    if (document.hidden || reduceMotion) return;
    renderFrame();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (rafId || document.hidden || reduceMotion) return;
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  motionQuery.addEventListener('change', (e) => {
    reduceMotion = e.matches;
    if (reduceMotion) stopLoop();
    else startLoop();
  });

  init();
  renderFrame();
  if (!reduceMotion && !document.hidden) startLoop();
})();

/* ---------- MICRO-INTERACTIONS ---------- */
(() => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = () => finePointer.matches && !reducedMotion.matches;

  /* stagger indices for scroll-reveal children */
  document.querySelectorAll('.reveal').forEach((section) => {
    section.querySelectorAll(
      '.section-head > *, .card, .hero-text > *, .hero-visual, .contact-terminal'
    ).forEach((el, i) => {
      el.classList.add('stagger');
      el.style.setProperty('--i', i);
    });
  });

  /* pause offscreen continuous CSS animations */
  const animContainers = document.querySelectorAll('.hero, .marquee, #contact');
  if (animContainers.length > 0) {
    const animObserver = new IntersectionObserver((entries) => {
      for (let i = 0; i < entries.length; i++) {
        entries[i].target.classList.toggle('is-offscreen', !entries[i].isIntersecting);
      }
    }, { rootMargin: '50px 0px' });
    animContainers.forEach((el) => animObserver.observe(el));
  }

  /* scroll progress bar (rAF-throttled, cached maxScroll) */
  const progress = document.querySelector('.scroll-progress');
  if (progress) {
    let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    let lastScale = '';
    let ticking = false;

    const update = () => {
      ticking = false;
      const p = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      const nextScale = p.toFixed(4);
      if (nextScale !== lastScale) {
        lastScale = nextScale;
        progress.style.transform = `scaleX(${nextScale})`;
      }
    };

    const recalcMax = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    if ('ResizeObserver' in window) {
      new ResizeObserver(recalcMax).observe(document.documentElement);
    } else {
      window.addEventListener('resize', recalcMax, { passive: true });
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* rAF-throttled pointer tracking helper (eliminates layout thrashing) */
  function attachHoverTracking(elements, onFrame, onLeave) {
    elements.forEach((el) => {
      let rafPending = false;
      let lastX = 0;
      let lastY = 0;

      el.addEventListener('pointermove', (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          onFrame(el, lastX, lastY);
        });
      }, { passive: true });

      el.addEventListener('pointerleave', () => {
        rafPending = false;
        onLeave(el);
      });
    });
  }

  if (canHover()) {
    /* card tilt follows the pointer (transform-only, CSS-var driven) */
    attachHoverTracking(
      document.querySelectorAll('.card'),
      (card, x, y) => {
        const r = card.getBoundingClientRect();
        const px = (x - r.left) / r.width - 0.5;
        const py = (y - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', `${(px * 3).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${(py * -3).toFixed(2)}deg`);
      },
      (card) => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      }
    );

    /* magnetic hero buttons */
    attachHoverTracking(
      document.querySelectorAll('.hero-actions .btn'),
      (btn, x, y) => {
        const r = btn.getBoundingClientRect();
        const mx = ((x - r.left) / r.width - 0.5) * 10;
        const my = ((y - r.top) / r.height - 0.5) * 8;
        btn.style.setProperty('--mag-x', `${mx.toFixed(1)}px`);
        btn.style.setProperty('--mag-y', `${my.toFixed(1)}px`);
      },
      (btn) => {
        btn.style.setProperty('--mag-x', '0px');
        btn.style.setProperty('--mag-y', '0px');
      }
    );
  }

  /* scrollspy: highlight the nav link of the section in view */
  const navLinks = new Map();
  document.querySelectorAll('.site-nav a').forEach((a) => {
    if (a.hash) navLinks.set(a.hash.slice(1), a);
  });
  if (navLinks.size > 0) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const link = navLinks.get(entry.target.id);
        if (!link || link.classList.contains('is-active')) return;
        navLinks.forEach((l) => l.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    navLinks.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* footer wordmark: split into letters for a hover wave */
  const wordmark = document.querySelector('.footer-wordmark');
  if (wordmark) {
    const text = wordmark.textContent;
    const frag = document.createDocumentFragment();
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = ch === '.' ? 'w-letter w-dot' : 'w-letter';
      span.textContent = ch;
      span.style.setProperty('--li', i);
      frag.appendChild(span);
    });
    wordmark.textContent = '';
    wordmark.appendChild(frag);
  }
})();

/* ---------- HERO RADIAL VECTOR FIELD ---------- */
(() => {
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('hero-field-canvas');
  if (!hero || !canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)');

  let reduceMotion = motionQuery.matches;
  let isTouch = touchQuery.matches;
  let heroVisible = true;
  let rafId = 0;
  let lastStepTime = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;

  const FRAME_MS = 1000 / 60;
  const INFLUENCE_RADIUS = 230;
  const AURA_RADIUS = 74;
  const SPRING_K = 0.085;
  const DAMPING = 0.82;
  const MAX_RIPPLES = 4;

  /* Typography safe-zone (radial negative-space aura around .hero-text) */
  let safeZone = { cx: 0, cy: 0, rx: 1, ry: 1, active: false };

  /* Precomputed theme color LUT (zero string allocations per frame) */
  let cobaltColor = '#2563EB';
  let rippleColor = '#2563EB';
  let slateToCobaltLut = [];

  function lerpChannel(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function buildPalette() {
    const light = isLightMode();
    cobaltColor = light ? '#2563EB' : '#3B82F6';
    rippleColor = light ? '#2563EB' : '#22D3EE';

    const baseRgb = light ? [46, 53, 64] : [148, 163, 184];
    const accentRgb = light ? [37, 99, 235] : [59, 130, 246];
    const steps = 16;
    slateToCobaltLut = Array.from({ length: steps }, (_, i) => {
      const t = i / (steps - 1);
      const r = lerpChannel(baseRgb[0], accentRgb[0], t);
      const g = lerpChannel(baseRgb[1], accentRgb[1], t);
      const b = lerpChannel(baseRgb[2], accentRgb[2], t);
      return `rgb(${r},${g},${b})`;
    });
  }
  window.updateHeroFieldTheme = () => {
    buildPalette();
    if (reduceMotion) draw();
  };

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  function shortestAngleDiff(from, to) {
    let diff = (to - from) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  /* Deterministic hash for subtle blueprint jitter without harsh randomness */
  function hash2d(ix, iy) {
    const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  let particles = [];
  const ripples = [];

  const pointer = {
    x: 0,
    y: 0,
    sx: 0,
    sy: 0,
    clientX: 0,
    clientY: 0,
    dirty: false,
    active: false,
    energy: 0,
    lastMoveAt: 0
  };

  function measureSafeZone() {
    const heroRect = hero.getBoundingClientRect();
    const textEl = hero.querySelector('.hero-text');
    if (!textEl || heroRect.width === 0) {
      safeZone.active = false;
      return;
    }
    const textRect = textEl.getBoundingClientRect();
    safeZone = {
      cx: textRect.left - heroRect.left + textRect.width * 0.48,
      cy: textRect.top - heroRect.top + textRect.height * 0.5,
      rx: Math.max(120, textRect.width * 0.58),
      ry: Math.max(100, textRect.height * 0.64),
      active: true
    };
  }

  function buildParticles() {
    particles = [];
    if (width <= 0 || height <= 0) return;

    measureSafeZone();

    const spacing = isTouch ? 74 : 44;
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    const offsetX = (width - (cols - 1) * spacing) * 0.5;
    const offsetY = (height - (rows - 1) * spacing) * 0.5;
    const focusX = width * 0.62;
    const focusY = height * 0.5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const h1 = hash2d(c, r);
        const h2 = hash2d(c + 19, r + 37);
        const h3 = hash2d(c + 53, r + 11);

        const ox = offsetX + c * spacing + (h1 - 0.5) * spacing * 0.42;
        const oy = offsetY + r * spacing + (h2 - 0.5) * spacing * 0.42;

        if (ox < 8 || ox > width - 8 || oy < 8 || oy > height - 8) continue;

        /* Clean radial negative-space aura around hero typography */
        let safeAlpha = 1;
        if (safeZone.active) {
          const dxT = (ox - safeZone.cx) / safeZone.rx;
          const dyT = (oy - safeZone.cy) / safeZone.ry;
          const distT = Math.hypot(dxT, dyT);
          if (distT < 0.78) continue;
          safeAlpha = smoothstep(0.78, 1.32, distT);
        }

        const radialAngle = Math.atan2(oy - focusY, ox - focusX);
        const kind = h3 < 0.72 ? 0 : (h3 < 0.9 ? 1 : 2);
        const isCobalt = h1 < 0.34;
        const len = 7 + h2 * 6;
        const thick = isCobalt ? 1.75 : 1.35;
        const size = 2.6 + h2 * 1.4;

        particles.push({
          ox,
          oy,
          x: ox,
          y: oy,
          vx: 0,
          vy: 0,
          baseAngle: radialAngle,
          angle: radialAngle,
          phase: h1 * Math.PI * 2 + (c * 0.25 + r * 0.18),
          kind,
          isCobalt,
          baseAlpha: (isCobalt ? 0.56 : 0.34) * safeAlpha,
          len,
          halfLen: len * 0.5,
          thick,
          halfThick: thick * 0.5,
          size,
          halfSize: size * 0.5,
          highlight: 0
        });
      }
    }
  }

  function resize() {
    width = hero.clientWidth;
    height = hero.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildParticles();
    if (reduceMotion) draw();
  }

  function step(dt, timeSec) {
    const nowMs = timeSec * 1000;

    if (pointer.dirty) {
      const rect = hero.getBoundingClientRect();
      pointer.x = pointer.clientX - rect.left;
      pointer.y = pointer.clientY - rect.top;
      if (!pointer.active) {
        pointer.sx = pointer.x;
        pointer.sy = pointer.y;
        pointer.active = true;
      }
      pointer.dirty = false;
    }

    /* Smooth pointer activation and graceful idle decay when inactive */
    const recentlyMoved = pointer.active && (nowMs - pointer.lastMoveAt < 2600);
    const targetEnergy = recentlyMoved ? 1 : 0;
    pointer.energy += (targetEnergy - pointer.energy) * Math.min(1, 0.08 * dt);

    if (pointer.active) {
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, 0.24 * dt);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, 0.24 * dt);
    }

    /* Advance click ripples */
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.radius += 9.2 * dt;
      rp.alpha = 1 - rp.radius / rp.maxRadius;
      if (rp.alpha <= 0) ripples.splice(i, 1);
    }

    const hasCursor = !isTouch && pointer.energy > 0.004;
    const hasRipples = ripples.length > 0;
    const dampPow = Math.pow(DAMPING, dt);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      /* Graceful idle drift */
      const driftX = Math.cos(timeSec * 0.72 + p.phase) * 3.4;
      const driftY = Math.sin(timeSec * 0.61 + p.phase * 1.27) * 3.4;
      let targetX = p.ox + driftX;
      let targetY = p.oy + driftY;
      let targetAngle = p.baseAngle + Math.sin(timeSec * 0.5 + p.phase) * 0.18;
      let targetHighlight = 0;

      /* Cursor radial repulsion & magnetic orientation */
      if (hasCursor) {
        const dx = p.x - pointer.sx;
        const dy = p.y - pointer.sy;
        const dist = Math.hypot(dx, dy);

        if (dist < INFLUENCE_RADIUS && dist > 0.001) {
          const falloff = 1 - dist / INFLUENCE_RADIUS;
          const f2 = falloff * falloff;
          const nx = dx / dist;
          const ny = dy / dist;

          const push = f2 * 40 * pointer.energy;
          const swirl = falloff * 11 * pointer.energy;
          targetX += nx * push - ny * swirl;
          targetY += ny * push + nx * swirl;

          const cursorAngle = Math.atan2(dy, dx);
          const orientWeight = Math.min(1, falloff * 1.35) * pointer.energy;
          targetAngle += shortestAngleDiff(targetAngle, cursorAngle) * orientWeight;
          targetHighlight = Math.max(targetHighlight, f2 * pointer.energy);
        }
      }

      /* Click ripple wavefront impulse */
      if (hasRipples) {
        for (let r = 0; r < ripples.length; r++) {
          const rp = ripples[r];
          const dxR = p.x - rp.x;
          const dyR = p.y - rp.y;
          const distR = Math.hypot(dxR, dyR);
          const band = 40 - Math.abs(distR - rp.radius);
          if (band > 0 && distR > 0.001) {
            const strength = (band / 40) * rp.alpha;
            const impulse = strength * 1.85 * dt;
            p.vx += (dxR / distR) * impulse;
            p.vy += (dyR / distR) * impulse;
            targetHighlight = Math.max(targetHighlight, strength);
          }
        }
      }

      /* Spring physics integration */
      p.vx = (p.vx + (targetX - p.x) * SPRING_K * dt) * dampPow;
      p.vy = (p.vy + (targetY - p.y) * SPRING_K * dt) * dampPow;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.angle += shortestAngleDiff(p.angle, targetAngle) * Math.min(1, 0.16 * dt);
      p.highlight += (targetHighlight - p.highlight) * Math.min(1, 0.18 * dt);
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const hasCursor = !isTouch && pointer.energy > 0.01;
    const lutMax = slateToCobaltLut.length - 1;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      let alpha = p.baseAlpha + p.highlight * 0.42;

      /* Radial negative-space aura directly under the cursor */
      if (hasCursor) {
        const dCursor = Math.hypot(p.x - pointer.sx, p.y - pointer.sy);
        if (dCursor < AURA_RADIUS) {
          const fade = smoothstep(24, AURA_RADIUS, dCursor);
          alpha *= 1 - (1 - fade) * pointer.energy * 0.88;
        }
      }

      if (alpha <= 0.015) continue;

      ctx.globalAlpha = Math.min(0.92, alpha);
      if (p.isCobalt) {
        ctx.fillStyle = cobaltColor;
      } else {
        const idx = Math.min(lutMax, Math.floor(p.highlight * lutMax));
        ctx.fillStyle = slateToCobaltLut[idx];
      }

      const cos = Math.cos(p.angle);
      const sin = Math.sin(p.angle);
      ctx.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, dpr * p.x, dpr * p.y);

      if (p.kind === 0) {
        ctx.fillRect(-p.halfLen, -p.halfThick, p.len, p.thick);
      } else if (p.kind === 1) {
        ctx.fillRect(-p.halfSize, -p.halfSize, p.size, p.size);
      } else {
        ctx.fillRect(-p.halfLen, -0.65, p.len, 1.3);
        ctx.fillRect(-0.65, -p.halfLen, 1.3, p.len);
      }
    }

    /* Crisp geometric click ripple ring */
    if (ripples.length > 0) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = rippleColor;
      ctx.lineWidth = 1.25;
      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        ctx.globalAlpha = rp.alpha * 0.3;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
  }

  function shouldRun() {
    return heroVisible && !document.hidden && !reduceMotion;
  }

  function tick(now) {
    rafId = 0;
    if (!shouldRun()) return;
    if (!lastStepTime || now - lastStepTime >= FRAME_MS - 1.5) {
      const dt = lastStepTime ? Math.min(2, (now - lastStepTime) / FRAME_MS) : 1;
      lastStepTime = now;
      step(dt, now * 0.001);
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (rafId || !shouldRun()) return;
    lastStepTime = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
    lastStepTime = 0;
  }

  /* Pointer tracking (rAF-synced, desktop fine pointers only) */
  hero.addEventListener('pointermove', (e) => {
    if (isTouch || e.pointerType === 'touch') return;
    pointer.clientX = e.clientX;
    pointer.clientY = e.clientY;
    pointer.dirty = true;
    pointer.lastMoveAt = performance.now();
  }, { passive: true });

  hero.addEventListener('pointerleave', () => {
    pointer.active = false;
    pointer.dirty = false;
  });

  hero.addEventListener('pointerdown', (e) => {
    if (reduceMotion || isTouch || e.pointerType === 'touch') return;
    const rect = hero.getBoundingClientRect();
    const rx = e.clientX - rect.left;
    const ry = e.clientY - rect.top;
    if (ripples.length >= MAX_RIPPLES) ripples.shift();
    ripples.push({
      x: rx,
      y: ry,
      radius: 14,
      maxRadius: 380,
      alpha: 1
    });
    pointer.x = rx;
    pointer.y = ry;
    pointer.sx = rx;
    pointer.sy = ry;
    pointer.active = true;
    pointer.dirty = false;
    pointer.lastMoveAt = performance.now();
  }, { passive: true });

  /* Pause automatically when hero scrolls out of view */
  const observer = new IntersectionObserver((entries) => {
    for (let i = 0; i < entries.length; i++) {
      heroVisible = entries[i].isIntersecting;
    }
    if (shouldRun()) start();
    else stop();
  }, { threshold: 0.01 });
  observer.observe(hero);

  document.addEventListener('visibilitychange', () => {
    if (shouldRun()) start();
    else stop();
  });

  motionQuery.addEventListener('change', (e) => {
    reduceMotion = e.matches;
    if (reduceMotion) {
      stop();
      draw();
    } else {
      start();
    }
  });

  touchQuery.addEventListener('change', (e) => {
    isTouch = e.matches;
    buildParticles();
    if (reduceMotion) draw();
  });

  let resizeRaf = 0;
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    }).observe(hero);
  } else {
    window.addEventListener('resize', () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    }, { passive: true });
  }

  buildPalette();
  resize();
  draw();
  start();
})();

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

/* ---------- ZEXTER CHAT ---------- */
const zexterResponses = {
  'hello': "Hey there! 👋 I'm Zexter, Zakaria's assistant. How can I help you today?",
  'hi': "Hi! Welcome to the chat. What would you like to know about Zakaria?",
  'email': 'You can reach Zakaria at zakariaqassifi10@gmail.com 📧',
  'contact': "Here's how to reach Zakaria:\n📧 Email: zakariaqassifi10@gmail.com\n📞 Phone: +212 633-008210\n🐙 GitHub: ZakariaQassifi\n💼 LinkedIn: Zakaria Qassifi",
  'phone': "Zakaria's phone number is +212 633-008210 📞",
  'github': 'Zakaria is on GitHub at github.com/ZakariaQassifi 🐙',
  'linkedin': 'Connect with Zakaria on LinkedIn: linkedin.com/in/zakaria-qassifi-87874b286/ 💼',
  'help': "I can help with:\n→ Contact information\n→ Zakaria's links\n\nTry asking about: email, phone, github, linkedin, contact.",
  'thanks': "You're welcome! Anything else I can do for you? 😊",
  'thank you': 'Happy to help! Let me know if you need anything else! 🙌',
  'default': "Thanks for reaching out! I'll make sure Zakaria gets your message. You can also email zakariaqassifi10@gmail.com or call +212 633-008210."
};

const zexterMatchers = Object.entries(zexterResponses)
  .filter(([key]) => key !== 'default')
  .map(([key, response]) => ({
    regex: new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`),
    response
  }));

function zexterReply(message) {
  const lower = message.toLowerCase();
  for (let i = 0; i < zexterMatchers.length; i++) {
    if (zexterMatchers[i].regex.test(lower)) {
      return zexterMatchers[i].response;
    }
  }
  return zexterResponses.default;
}

function handleZexterMessage(event) {
  event.preventDefault();
  const input = document.getElementById('zexter-input');
  const message = input.value.trim();
  if (!message) return;

  addChatMessage(message, 'user');
  input.value = '';
  input.focus();

  window.setTimeout(() => {
    addChatMessage(zexterReply(message), 'bot');
  }, 500);
}

function addChatMessage(message, kind) {
  const container = document.getElementById('zexter-chat');
  if (!container) return;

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
  time.textContent = `[${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]`;

  const content = document.createElement('div');
  content.className = 'msg-content msg-text';
  content.textContent = message;

  head.append(prefix, time);
  bubble.append(head, content);
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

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

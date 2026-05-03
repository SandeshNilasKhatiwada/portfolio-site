// Portfolio — main.js
// ─────────────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initSmoothScrolling();
  initHeaderEffects();
  initScrollReveal();
  initParticles();
  initTypedAnimation();
  initCounters();
  initSkillBars();
  initVideoCarousel();
  initScrollProgress();
  initLazyImages();
});

// ── Mobile Menu ───────────────────────────────────────────────────────────────
function initMobileMenu() {
  const toggle   = document.getElementById('nav-toggle');
  const menu     = document.getElementById('nav-menu');
  const overlay  = document.getElementById('nav-overlay');

  if (!toggle || !menu) return;

  const openMenu = () => {
    menu.classList.add('active');
    toggle.classList.add('active');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (overlay) { overlay.classList.add('active'); overlay.setAttribute('aria-hidden', 'false'); }
  };

  const closeMenu = () => {
    menu.classList.remove('active');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (overlay) { overlay.classList.remove('active'); overlay.setAttribute('aria-hidden', 'true'); }
  };

  toggle.addEventListener('click', () => {
    menu.classList.contains('active') ? closeMenu() : openMenu();
  });

  if (overlay) overlay.addEventListener('click', closeMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('active')) {
      closeMenu();
      toggle.focus();
    }
  });

  menu.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', closeMenu));
}

// ── Smooth Scrolling ──────────────────────────────────────────────────────────
function initSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerH = document.querySelector('.header')?.offsetHeight || 70;
      const top = target.getBoundingClientRect().top + window.pageYOffset - headerH - 16;
      smoothScrollTo(top);
      updateActiveNav(targetId);
    });
  });
}

function smoothScrollTo(target, duration = 800) {
  const start    = window.pageYOffset;
  const distance = target - start;
  let startTime  = null;
  const step = (now) => {
    if (!startTime) startTime = now;
    const t = Math.min((now - startTime) / duration, 1);
    const ease = t < 0.5 ? 4*t*t*t : (t-1)*(2*t-2)*(2*t-2)+1;
    window.scrollTo(0, start + distance * ease);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function updateActiveNav(targetId) {
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.getAttribute('href') === targetId);
  });
}

// ── Header Effects ────────────────────────────────────────────────────────────
function initHeaderEffects() {
  const header = document.querySelector('.header');
  if (!header) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        header.classList.toggle('scrolled', window.pageYOffset > 80);
        updateActiveNavOnScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

function updateActiveNavOnScroll() {
  const sections  = document.querySelectorAll('section[id]');
  const scrollPos = window.pageYOffset + 150;
  sections.forEach(s => {
    if (scrollPos >= s.offsetTop && scrollPos < s.offsetTop + s.offsetHeight) {
      updateActiveNav('#' + s.id);
    }
  });
}

// ── Scroll Reveal ─────────────────────────────────────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const delay = parseInt(entry.target.dataset.delay || 0);
      setTimeout(() => entry.target.classList.add('revealed'), delay);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => obs.observe(el));
}

// ── Particles Canvas ──────────────────────────────────────────────────────────
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx   = canvas.getContext('2d');
  const COUNT = 60;
  const DIST  = 130;
  let W, H, particles;

  const resize = () => {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  };

  function Particle() {
    this.x  = Math.random() * W;
    this.y  = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.r  = Math.random() * 2 + 1;
    this.a  = Math.random() * 0.5 + 0.2;
  }
  Particle.prototype.update = function() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0) this.x = W; if (this.x > W) this.x = 0;
    if (this.y < 0) this.y = H; if (this.y > H) this.y = 0;
  };
  Particle.prototype.draw = function() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,122,0,' + this.a + ')';
    ctx.fill();
  };

  const init = () => { resize(); particles = Array.from({length: COUNT}, () => new Particle()); };

  const animate = () => {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx*dx + dy*dy);
        if (d < DIST) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = 'rgba(255,122,0,' + (0.12 * (1 - d/DIST)) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  };

  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(resize, 150); });
  init();
  animate();
}

// ── Typed Animation ───────────────────────────────────────────────────────────
function initTypedAnimation() {
  const el = document.getElementById('typed-role');
  if (!el) return;
  const roles = [
    'Senior Full Stack Engineer',
    'PERN & MERN Specialist',
    'AWS Cloud Architect',
    'React & Node.js Expert',
    'Technical Lead'
  ];
  let ri = 0, ci = 0, del = false;
  const tick = () => {
    const cur = roles[ri];
    if (!del) {
      el.textContent = cur.slice(0, ++ci);
      if (ci === cur.length) { del = true; setTimeout(tick, 1800); return; }
      setTimeout(tick, 80);
    } else {
      el.textContent = cur.slice(0, --ci);
      if (ci === 0) { del = false; ri = (ri + 1) % roles.length; setTimeout(tick, 300); return; }
      setTimeout(tick, 40);
    }
  };
  setTimeout(tick, 600);
}

// ── Counter Animation ─────────────────────────────────────────────────────────
function initCounters() {
  const els = document.querySelectorAll('.stat-number[data-target]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const dur    = 1500;
      let start    = null;
      const step = (now) => {
        if (!start) start = now;
        const t    = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(ease * target) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  els.forEach(el => obs.observe(el));
}

// ── Skill Bars ────────────────────────────────────────────────────────────────
function initSkillBars() {
  const fills = document.querySelectorAll('.skill-fill[data-width]');
  if (!fills.length || !('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      setTimeout(() => { entry.target.style.width = entry.target.dataset.width + '%'; }, 200);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.3 });
  fills.forEach(el => obs.observe(el));
}

// ── Video Carousel ────────────────────────────────────────────────────────────
function initVideoCarousel() {
  const carousel  = document.querySelector('.video-carousel');
  const prevBtn   = document.querySelector('.carousel-control.prev');
  const nextBtn   = document.querySelector('.carousel-control.next');
  const container = document.querySelector('.video-carousel-container');
  if (!carousel || !prevBtn || !nextBtn || !container) return;

  let current = 0, transitioning = false;
  let touchStartX = 0, touchStartY = 0, isDragging = false;
  const items = carousel.querySelectorAll('.carousel-item');
  const total = items.length;

  const getVis = () => { const w = window.innerWidth; return w < 768 ? 1 : w < 1200 ? 2 : 3; };

  const update = (animate) => {
    const vis  = getVis();
    const cw   = container.offsetWidth;
    const gap  = 32;
    const iw   = (cw - gap * (vis - 1)) / vis;
    const max  = Math.max(0, total - vis);
    current    = Math.max(0, Math.min(current, max));
    carousel.style.transition = animate ? 'transform 0.6s cubic-bezier(0.4,0,0.2,1)' : 'none';
    carousel.style.transform  = 'translateX(-' + (current * (iw + gap)) + 'px)';
    prevBtn.disabled = current <= 0;
    nextBtn.disabled = current >= max;
    prevBtn.style.opacity = current <= 0 ? '0.5' : '1';
    nextBtn.style.opacity = current >= max ? '0.5' : '1';
    if (animate) { transitioning = true; setTimeout(() => transitioning = false, 600); }
  };

  const move = (dir) => {
    if (transitioning) return;
    const max = Math.max(0, total - getVis());
    if (dir === 'next' && current < max) current++;
    else if (dir === 'prev' && current > 0) current--;
    update(true);
  };

  prevBtn.addEventListener('click', () => move('prev'));
  nextBtn.addEventListener('click', () => move('next'));
  container.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); move('prev'); }
    if (e.key === 'ArrowRight') { e.preventDefault(); move('next'); }
  });
  carousel.addEventListener('touchstart', e => {
    if (e.target.closest('iframe')) return;
    touchStartX = e.touches[0].clientX; touchStartY = e.touches[0].clientY; isDragging = false;
  }, { passive: true });
  carousel.addEventListener('touchmove', e => {
    if (e.target.closest('iframe')) return;
    const dx = Math.abs(e.touches[0].clientX - touchStartX);
    const dy = Math.abs(e.touches[0].clientY - touchStartY);
    if (dx > dy && dx > 10) { isDragging = true; e.preventDefault(); }
  }, { passive: false });
  carousel.addEventListener('touchend', e => {
    if (e.target.closest('iframe') || !isDragging) return;
    const dist = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dist) > 50) move(dist > 0 ? 'next' : 'prev');
    isDragging = false;
  }, { passive: true });

  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => update(false), 150); });
  update(false);
  initVideoModal();
}

function initVideoModal() {
  const btns = document.querySelectorAll('.play-video-btn');
  if (!btns.length) return;
  let modal = document.querySelector('.video-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'video-modal';
    modal.innerHTML = '<div class="video-modal-content"><div class="video-modal-header"><h3 class="video-modal-title">Project Demo</h3><button class="modal-close" aria-label="Close video"><i class="fas fa-times"></i></button></div><div class="video-modal-body"><iframe src="" frameborder="0" allowfullscreen></iframe></div></div>';
    document.body.appendChild(modal);
  }
  const closeModal = () => {
    modal.querySelector('iframe').src = '';
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };
  modal.querySelector('.modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('active')) closeModal(); });
  btns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      modal.querySelector('iframe').src = 'https://www.youtube.com/embed/' + btn.getAttribute('data-video-id') + '?autoplay=1&rel=0';
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      modal.querySelector('.modal-close').focus();
    });
  });
}

// ── Scroll Progress Bar ───────────────────────────────────────────────────────
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText = 'position:fixed;top:0;left:0;width:0%;height:3px;background:linear-gradient(90deg,#FF7A00,#FF9D3F);z-index:9999;pointer-events:none;transition:width .1s linear;';
  document.body.appendChild(bar);
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const pct = (window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        bar.style.width = Math.min(pct, 100) + '%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ── Lazy Images ───────────────────────────────────────────────────────────────
function initLazyImages() {
  if (!('IntersectionObserver' in window)) return;
  const imgs = document.querySelectorAll('img[data-src]');
  if (!imgs.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const img = entry.target;
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
      obs.unobserve(img);
    });
  });
  imgs.forEach(img => obs.observe(img));
}

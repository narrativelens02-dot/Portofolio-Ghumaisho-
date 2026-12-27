(() => {
  'use strict';

  // ═══════════════════════════════════════════════
  // CONFIG
  // ═══════════════════════════════════════════════
  const PAGES = ['landing', 'identitas', 'karya', 'skill', 'layanan', 'kontak'];
  const CATEGORY_LABELS = {
    'desain-grafis': 'Desain Grafis',
    'ui-ux': 'UI/UX Design',
    'web-dev': 'Web Development',
  };

  // ═══════════════════════════════════════════════
  // STATE
  // ═══════════════════════════════════════════════
  let currentPage = 'landing';
  let isAnimating = false;
  let activeFilter = 'all';

  // ═══════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // ═══════════════════════════════════════════════
  // PAGE ROUTER
  // ═══════════════════════════════════════════════
  const goTo = (target) => {
    if (!target || target === currentPage || isAnimating) return;
    if (!PAGES.includes(target)) return;

    isAnimating = true;

    const fromEl = $(`page-${currentPage}`);
    const toEl   = $(`page-${target}`);
    if (!fromEl || !toEl) { isAnimating = false; return; }

    const dir = PAGES.indexOf(target) > PAGES.indexOf(currentPage) ? 1 : -1;

    // Prep incoming page
    gsap.set(toEl, { display: 'flex', opacity: 0, x: dir * 60, y: dir * 20 });

    // Animate out current
    gsap.to(fromEl, {
      opacity: 0, x: dir * -60, y: dir * -20,
      duration: 0.45, ease: 'power2.in',
      onComplete: () => {
        gsap.set(fromEl, { display: 'none', x: 0, y: 0 });
        currentPage = target;
        updateNav(target);
        updateDots(target);

        // Animate in
        gsap.to(toEl, {
          opacity: 1, x: 0, y: 0,
          duration: 0.55, ease: 'power3.out',
          onComplete: () => {
            isAnimating = false;
            runPageAnimation(target);
          },
        });
      },
    });
  };

  // Initial page show (no transition)
  const showInitial = () => {
    PAGES.forEach((p) => {
      const el = $(`page-${p}`);
      if (!el) return;
      if (p === 'landing') {
        gsap.set(el, { display: 'flex', opacity: 1 });
      } else {
        gsap.set(el, { display: 'none', opacity: 0 });
      }
    });
    runPageAnimation('landing');
  };

  // ═══════════════════════════════════════════════
  // PER-PAGE ANIMATIONS
  // ═══════════════════════════════════════════════
  const runPageAnimation = (page) => {
    if (typeof gsap === 'undefined') return;

    switch (page) {

      // ── LANDING: orbs already CSS animated; animate text in ──
      case 'landing': {
        const tl = gsap.timeline();
        tl.fromTo('.landing-eyebrow', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
          .fromTo('.landing-title',   { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3')
          .fromTo('.landing-sub',     { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
          .fromTo('.landing-cta',     { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.4)' }, '-=0.3')
          .fromTo('.landing-hint',    { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.1');
        break;
      }

      // ── IDENTITAS: split screen slide-in ──
      case 'identitas': {
        const tl = gsap.timeline();
        tl.fromTo('#splitLeft',
            { x: -80, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.75, ease: 'power3.out' })
          .fromTo('#splitRight',
            { x: 80, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.75, ease: 'power3.out' }, '-=0.55')
          // Stagger children inside left panel
          .fromTo('#splitLeft .hero-badge, #splitLeft .hero-title, #splitLeft .hero-subtitle, #splitLeft .hero-skills, #splitLeft .hero-actions',
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.1 }, '-=0.4');
        break;
      }

      // ── KARYA: header fade-up, cards stagger ──
      case 'karya': {
        renderPortfolio();
        const tl = gsap.timeline();
        tl.fromTo('#karyaHeader',
            { opacity: 0, y: 32 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
          .fromTo('#karyaToolbar',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3')
          .add(() => animateCards(), '-=0.1');
        break;
      }

      // ── SKILL: left story + right tools slide in ──
      case 'skill': {
        const tl = gsap.timeline();
        tl.fromTo('#skillHeader',
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' })
          .fromTo('#skillStory',
            { opacity: 0, x: -60 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '-=0.2')
          .fromTo('#skillTools',
            { opacity: 0, x: 60 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '-=0.5')
          .fromTo('#skillAchievements .achievement-card',
            { opacity: 0, y: 24, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.3)', stagger: 0.1 }, '-=0.3')
          .fromTo('.tool-group',
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.08 }, '-=0.4');
        break;
      }

      // ── LAYANAN: header + cards stagger ──
      case 'layanan': {
        const tl = gsap.timeline();
        tl.fromTo('#layananHeader',
            { opacity: 0, y: 32 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
          .fromTo(['#svc-1', '#svc-2', '#svc-3'],
            { opacity: 0, y: 40, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out', stagger: 0.15 }, '-=0.3')
          .fromTo('#layananCta',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.1');
        break;
      }

      // ── KONTAK: left info + right form slide in ──
      case 'kontak': {
        const tl = gsap.timeline();
        tl.fromTo('#kontakInfo',
            { opacity: 0, x: -60 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' })
          .fromTo('.contact-form',
            { opacity: 0, x: 60 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '-=0.5')
          .fromTo('.contact-form .form-group',
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.07 }, '-=0.4');
        break;
      }
    }
  };

  // ═══════════════════════════════════════════════
  // NAV & DOTS
  // ═══════════════════════════════════════════════
  const updateNav = (page) => {
    const header = $('siteHeader');
    if (!header) return;

    // Hide header on landing
    if (page === 'landing') {
      gsap.to(header, { opacity: 0, y: -10, duration: 0.3, pointerEvents: 'none' });
    } else {
      gsap.to(header, { opacity: 1, y: 0, duration: 0.4, pointerEvents: 'all' });
    }

    // Active state on nav links
    document.querySelectorAll('[data-page]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.page === page);
    });
  };

  const updateDots = (page) => {
    const idx = PAGES.indexOf(page);
    document.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('dot-active', i === idx);
    });
  };

  // ═══════════════════════════════════════════════
  // CLICK DELEGATION — data-page
  // ═══════════════════════════════════════════════
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn) return;

    const target = btn.dataset.page;

    // Close modal if open
    const modal = $('projectModal');
    if (modal && !modal.hidden) closeProjectModal();

    // Close mobile nav
    const navMobile = $('navMobile');
    if (navMobile && !navMobile.hidden) {
      navMobile.hidden = true;
      $('navToggle')?.setAttribute('aria-expanded', 'false');
    }

    goTo(target);
  });

  // Brand button → landing
  $('navBrandBtn')?.addEventListener('click', () => goTo('landing'));

  // ═══════════════════════════════════════════════
  // MOBILE NAV TOGGLE
  // ═══════════════════════════════════════════════
  $('navToggle')?.addEventListener('click', () => {
    const navMobile = $('navMobile');
    if (!navMobile) return;
    const open = $('navToggle').getAttribute('aria-expanded') === 'true';
    $('navToggle').setAttribute('aria-expanded', String(!open));
    navMobile.hidden = open;
  });

  // ═══════════════════════════════════════════════
  // KEYBOARD / SCROLL NAVIGATION
  // ═══════════════════════════════════════════════
  let wheelCooldown = false;
  window.addEventListener('wheel', (e) => {
    // Only intercept on full-screen pages (landing & identitas)
    if (!['landing', 'identitas'].includes(currentPage)) return;
    if (wheelCooldown || isAnimating) return;
    const dir = e.deltaY > 30 ? 1 : e.deltaY < -30 ? -1 : 0;
    if (!dir) return;
    wheelCooldown = true;
    setTimeout(() => { wheelCooldown = false; }, 800);
    const idx = PAGES.indexOf(currentPage) + dir;
    if (idx >= 0 && idx < PAGES.length) goTo(PAGES[idx]);
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      const idx = PAGES.indexOf(currentPage) + 1;
      if (idx < PAGES.length) goTo(PAGES[idx]);
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      const idx = PAGES.indexOf(currentPage) - 1;
      if (idx >= 0) goTo(PAGES[idx]);
    }
    if (e.key === 'Escape') {
      const modal = $('projectModal');
      if (modal && !modal.hidden) closeProjectModal();
    }
  });

  // ═══════════════════════════════════════════════
  // PORTFOLIO RENDER
  // ═══════════════════════════════════════════════
  const getProjects = () =>
    Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];

  const updateCounts = (projects) => {
    const counts = {
      all: projects.length,
      'desain-grafis': projects.filter((p) => p.category === 'desain-grafis').length,
      'ui-ux':         projects.filter((p) => p.category === 'ui-ux').length,
      'web-dev':       projects.filter((p) => p.category === 'web-dev').length,
    };
    document.querySelectorAll('[data-count]').forEach((el) => {
      el.textContent = String(counts[el.dataset.count] ?? 0);
    });
  };

  const renderPortfolio = () => {
    const grid  = $('portfolioGrid');
    const empty = $('portfolioEmpty');
    if (!grid || !empty) return;

    const projects = getProjects();
    updateCounts(projects);

    const filtered = activeFilter === 'all'
      ? projects
      : projects.filter((p) => p.category === activeFilter);

    empty.hidden = filtered.length > 0;
    if (!filtered.length) { grid.innerHTML = ''; return; }

    grid.innerHTML = filtered.map((proj) => {
      const catLabel = CATEGORY_LABELS[proj.category] || proj.category;
      const mediaHtml = proj.image
        ? `<img src="${proj.image}" alt="${escapeHtml(proj.title)}" class="project-thumb" />`
        : `<div class="project-thumb-placeholder">${escapeHtml(catLabel.toUpperCase())}</div>`;
      const extLink = proj.link
        ? `<a href="${escapeHtml(proj.link)}" target="_blank" rel="noopener noreferrer" class="project-ext">Kunjungi Situs</a>`
        : '';
      return `
        <article class="project-card" data-id="${escapeHtml(proj.id)}">
          <div class="project-media">
            ${mediaHtml}
            <span class="project-category-tag">${escapeHtml(catLabel)}</span>
          </div>
          <div class="project-body">
            <div class="project-meta">
              <span class="mono-label">${escapeHtml(proj.year || '2026')}</span>
              <span class="mono-label">${escapeHtml(proj.tag || catLabel)}</span>
            </div>
            <h3 class="project-title">${escapeHtml(proj.title)}</h3>
            <dl class="project-details">
              <div><dt>Peran</dt><dd>${escapeHtml(proj.role)}</dd></div>
              <div><dt>Hasil</dt><dd>${escapeHtml(proj.result)}</dd></div>
            </dl>
            <div class="project-footer">
              <button type="button" class="project-link btn-detail" data-id="${escapeHtml(proj.id)}">
                Detail Proyek
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
              </button>
              ${extLink}
            </div>
          </div>
        </article>`;
    }).join('');
  };

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      renderPortfolio();
      setTimeout(animateCards, 50);
    });
  });

  // Animate portfolio cards
  const animateCards = () => {
    const cards = document.querySelectorAll('#portfolioGrid .project-card');
    if (!cards.length) return;
    gsap.fromTo(cards,
      { opacity: 0, y: 32, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', stagger: 0.1 }
    );
  };

  // ═══════════════════════════════════════════════
  // PROJECT DETAIL MODAL
  // ═══════════════════════════════════════════════
  const closeProjectModal = () => {
    const modal = $('projectModal');
    if (!modal) return;
    gsap.to(modal.querySelector('.modal-dialog'), {
      opacity: 0, y: 20, scale: 0.97, duration: 0.3, ease: 'power2.in',
      onComplete: () => {
        modal.hidden = true;
        document.body.style.overflow = '';
      }
    });
  };

  $('portfolioGrid')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-detail');
    if (!btn) return;
    const proj = getProjects().find((p) => p.id === btn.dataset.id);
    if (!proj) return;

    const modal = $('projectModal');
    if (!modal) return;

    $('modalCategory').textContent   = CATEGORY_LABELS[proj.category] || proj.category;
    $('modalTitle').textContent      = proj.title;
    $('modalSummary').textContent    = `${proj.role} — ${proj.result}`;
    $('modalRole').textContent       = proj.role;
    $('modalResult').textContent     = proj.result;

    const featWrap = $('modalFeaturesWrap');
    const featList = $('modalFeatures');
    if (featWrap && featList) {
      if (proj.features?.length) {
        featList.innerHTML = proj.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
        featWrap.hidden = false;
      } else {
        featWrap.hidden = true;
      }
    }

    const stackWrap = $('modalStackWrap');
    const stackEl   = $('modalStack');
    if (stackWrap && stackEl) {
      if (proj.stack) { stackEl.textContent = proj.stack; stackWrap.hidden = false; }
      else stackWrap.hidden = true;
    }

    const preview    = $('modalPreview');
    const previewImg = $('modalPreviewImg');
    if (preview && previewImg) {
      if (proj.image) { previewImg.src = proj.image; previewImg.alt = proj.title; preview.hidden = false; }
      else preview.hidden = true;
    }

    const extLink = $('modalExternalLink');
    if (extLink) {
      if (proj.link) { extLink.href = proj.link; extLink.hidden = false; }
      else extLink.hidden = true;
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const dialog = modal.querySelector('.modal-dialog');
    gsap.fromTo(dialog,
      { opacity: 0, y: 32, scale: 0.95 },
      { opacity: 1, y: 0,  scale: 1, duration: 0.45, ease: 'back.out(1.3)' }
    );
    $('modalClose')?.focus();
  });

  $('modalClose')?.addEventListener('click', closeProjectModal);
  $('modalInquire')?.addEventListener('click', () => { closeProjectModal(); });
  $('projectModal')?.addEventListener('click', (e) => {
    if (e.target === $('projectModal')) closeProjectModal();
  });

  // ═══════════════════════════════════════════════
  // CONTACT FORM
  // ═══════════════════════════════════════════════
  $('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name    = $('senderName')?.value.trim();
    const email   = $('senderEmail')?.value.trim();
    const service = $('serviceType')?.value;
    const message = $('senderMessage')?.value.trim();
    const status  = $('formStatus');

    if (!name || !email || !message) {
      status.textContent = 'Mohon lengkapi nama, email, dan pesan singkat Anda.';
      status.className = 'form-status is-error';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = 'Format alamat email belum valid.';
      status.className = 'form-status is-error';
      return;
    }
    status.textContent = `Terima kasih, ${name}! Pesan untuk layanan "${service}" telah dicatat.`;
    status.className = 'form-status is-success';
    $('contactForm').reset();
  });

  // ═══════════════════════════════════════════════
  // INIT
  // ═══════════════════════════════════════════════
  showInitial();
  updateNav('landing');
  updateDots('landing');

})();

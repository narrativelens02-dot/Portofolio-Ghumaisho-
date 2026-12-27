(() => {
  'use strict';

  // ═══════════════════════════════════════════════
  // CONFIG
  // ═══════════════════════════════════════════════
  const PAGES = ['landing', 'identitas', 'karya', 'skill', 'layanan', 'kontak'];
  const SCROLL_PAGES = ['karya', 'skill', 'layanan', 'kontak'];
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
  let activeLenis = null;
  let phoneScrollTrigger = null;
  let currentStepIndex = 0;

  // ═══════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  // ═══════════════════════════════════════════════
  // LENIS SMOOTH SCROLL
  // ═══════════════════════════════════════════════
  const destroyLenis = () => {
    if (activeLenis) {
      activeLenis.destroy();
      activeLenis = null;
    }
    if (phoneScrollTrigger) {
      phoneScrollTrigger.kill();
      phoneScrollTrigger = null;
    }
    ScrollTrigger.getAll().forEach((st) => st.kill());
  };

  const initLenis = (page) => {
    destroyLenis();
    if (!SCROLL_PAGES.includes(page)) return;

    const scrollEl = document.querySelector(`#page-${page} .page-scroll-inner`);
    if (!scrollEl) return;

    activeLenis = new Lenis({
      wrapper: scrollEl,
      content: scrollEl,
      smoothWheel: true,
      lerp: 0.1,
      duration: 1.2,
    });

    const raf = (time) => {
      if (!activeLenis) return;
      activeLenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);

    // Register ScrollTrigger scroller
    if (page === 'karya') {
      ScrollTrigger.scrollerProxy(scrollEl, {
        scrollTop(value) {
          if (arguments.length) {
            scrollEl.scrollTop = value;
          }
          return scrollEl.scrollTop;
        },
        getBoundingClientRect() {
          return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
        },
      });
      activeLenis.on('scroll', ScrollTrigger.update);
      ScrollTrigger.addEventListener('refresh', () => activeLenis.resize());
      ScrollTrigger.refresh();
      setTimeout(() => setupPhonePinScrollTrigger(scrollEl), 100);
    }
  };

  // ═══════════════════════════════════════════════
  // PHONE PIN SCROLL TRIGGER
  // ═══════════════════════════════════════════════
  const setupPhonePinScrollTrigger = (scrollEl) => {
    const steps    = document.querySelectorAll('.phone-step');
    const stepDots = document.querySelectorAll('.step-dot');
    if (!steps.length) return;

    // Set step aktif berdasarkan scroll position di dalam scrollEl
    const updateStep = () => {
      const right = document.getElementById('phonePinRight');
      if (!right) return;

      const rightRect = right.getBoundingClientRect();
      const stepEls   = Array.from(steps);
      let activeIdx   = 0;

      stepEls.forEach((step, i) => {
        const r = step.getBoundingClientRect();
        // Step dianggap aktif kalau atas-nya sudah lewat tengah layar
        if (r.top < window.innerHeight * 0.55) activeIdx = i;
      });

      stepEls.forEach((s, i) => s.classList.toggle('is-active', i === activeIdx));
      stepDots.forEach((d, i) => d.classList.toggle('step-dot-active', i === activeIdx));
    };

    // Listen on scroll element
    scrollEl.addEventListener('scroll', updateStep, { passive: true });
    updateStep();
  };

  // ═══════════════════════════════════════════════
  // WORD-BY-WORD TITLE SPLIT ANIMATION
  // ═══════════════════════════════════════════════
  const splitAndAnimateTitles = (container) => {
    if (!container) return;
    const titles = container.querySelectorAll(
      'h1.landing-title, h2.section-title, h2.hero-title'
    );

    titles.forEach((el) => {
      // Skip if already split
      if (el.dataset.split === 'done') return;
      el.dataset.split = 'done';

      // For landing title (.lt-solid + .lt-outline), animate differently
      if (el.classList.contains('landing-title')) {
        const spans = el.querySelectorAll('.lt-solid, .lt-outline');
        gsap.fromTo(
          spans,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.12, delay: 0.2 }
        );
        return;
      }

      // For other titles: split text nodes into word spans
      // Preserve child elements (spans with classes like text-gold)
      const originalHTML = el.innerHTML;
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = originalHTML;

      const wordSpans = [];

      const processNode = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent;
          const words = text.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          words.forEach((word) => {
            if (/^\s+$/.test(word) || word === '') {
              frag.appendChild(document.createTextNode(word));
            } else {
              const outer = document.createElement('span');
              outer.className = 'word-wrap';
              outer.style.display = 'inline-block';
              outer.style.overflow = 'hidden';
              outer.style.verticalAlign = 'bottom';
              const inner = document.createElement('span');
              inner.className = 'word-inner';
              inner.style.display = 'inline-block';
              inner.textContent = word;
              outer.appendChild(inner);
              frag.appendChild(outer);
              wordSpans.push(inner);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          // Process child text nodes inside elements (e.g. <span class="text-gold">)
          Array.from(node.childNodes).forEach(processNode);
        }
      };

      Array.from(tempDiv.childNodes).forEach(processNode);
      el.innerHTML = tempDiv.innerHTML;

      // Re-collect word-inners after innerHTML update
      const freshWordInners = Array.from(el.querySelectorAll('.word-inner'));
      if (freshWordInners.length) {
        gsap.fromTo(
          freshWordInners,
          { y: '110%', opacity: 0 },
          {
            y: '0%',
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.08,
            delay: 0.1,
          }
        );
      }
    });
  };

  // ═══════════════════════════════════════════════
  // CURTAIN WIPE TRANSITION
  // ═══════════════════════════════════════════════
  const curtainTransition = (fromEl, toEl, dir, onMidpoint, onComplete) => {
    const curtain = $('curtain');

    // dir: 1 = forward (wipe right→left), -1 = backward (wipe left→right)
    // Forward: curtain comes in from right, exits to left
    // Backward: curtain comes in from left, exits to right

    const inFrom  = dir >= 0 ? 'inset(0 100% 0 0)' : 'inset(0 0% 0 100%)';
    const inTo    = 'inset(0 0% 0 0%)';
    const outFrom = 'inset(0 0% 0 0%)';
    const outTo   = dir >= 0 ? 'inset(0 0% 0 100%)' : 'inset(0 100% 0 0%)';

    gsap.set(curtain, { clipPath: inFrom, pointerEvents: 'all' });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(curtain, { pointerEvents: 'none' });
        if (onComplete) onComplete();
      },
    });

    // Phase 1: curtain sweeps in
    tl.to(curtain, {
      clipPath: inTo,
      duration: 0.38,
      ease: 'power3.inOut',
      onComplete: () => {
        if (onMidpoint) onMidpoint();
      },
    });

    // Phase 2: curtain sweeps out
    tl.to(curtain, {
      clipPath: outTo,
      duration: 0.38,
      ease: 'power3.inOut',
    }, '+=0.04');
  };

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

    curtainTransition(
      fromEl,
      toEl,
      dir,
      // Midpoint: swap pages while curtain covers screen
      () => {
        gsap.set(fromEl, { display: 'none' });
        gsap.set(toEl, { display: 'flex', opacity: 1 });
        currentPage = target;
        updateNav(target);
        updateDots(target);
        destroyLenis();
        initLenis(target);
      },
      // Complete: curtain gone, run page animation
      () => {
        isAnimating = false;
        runPageAnimation(target);
      }
    );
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

    const pageEl = $(`page-${page}`);
    if (!pageEl) return;

    // Always run word-split on headings
    splitAndAnimateTitles(pageEl);

    switch (page) {

      case 'landing': {
        const tl = gsap.timeline();
        tl.fromTo('.landing-eyebrow',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
          .fromTo('.landing-sub',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
          .fromTo('.landing-cta',
            { opacity: 0, scale: 0.85 },
            { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.4)' }, '-=0.3')
          .fromTo('.landing-hint',
            { opacity: 0 },
            { opacity: 1, duration: 0.5 }, '-=0.1');
        break;
      }

      case 'identitas': {
        const tl = gsap.timeline();
        tl.fromTo('#splitLeft',
            { x: -60, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.65, ease: 'power3.out' })
          .fromTo('#splitRight',
            { x: 60, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }, '-=0.5')
          .fromTo('#splitLeft .hero-badge, #splitLeft .hero-subtitle, #splitLeft .hero-skills, #splitLeft .hero-actions',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.1 }, '-=0.35');
        break;
      }

      case 'karya': {
        initKaryaCarousel();
        const tl = gsap.timeline();
        tl.fromTo('.karya-phone-col',
            { opacity: 0, x: -40 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' })
          .fromTo('.karya-info-col',
            { opacity: 0, x: 40 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '-=0.5');
        break;
      }

      case 'skill': {
        const tl = gsap.timeline();
        tl.fromTo('#skillHeader',
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' })
          .fromTo('#skillStory',
            { opacity: 0, x: -50 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '-=0.2')
          .fromTo('#skillTools',
            { opacity: 0, x: 50 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '-=0.5')
          .fromTo('#skillAchievements .achievement-card',
            { opacity: 0, y: 24, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.3)', stagger: 0.1 }, '-=0.3')
          .fromTo('.tool-group',
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.08 }, '-=0.4');
        break;
      }

      case 'layanan': {
        const tl = gsap.timeline();
        tl.fromTo('#layananHeader',
            { opacity: 0, y: 28 },
            { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
          .fromTo(['#svc-1', '#svc-2', '#svc-3'],
            { opacity: 0, y: 40, rotateX: 8, scale: 0.97 },
            { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.65, ease: 'power3.out', stagger: 0.14 }, '-=0.3')
          .fromTo('#layananCta',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.1');
        break;
      }

      case 'kontak': {
        const tl = gsap.timeline();
        tl.fromTo('#kontakInfo',
            { opacity: 0, x: -50 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' })
          .fromTo('.contact-form',
            { opacity: 0, x: 50 },
            { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '-=0.5')
          .fromTo('.contact-form .form-group',
            { opacity: 0, y: 14 },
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

    if (page === 'landing') {
      gsap.to(header, { opacity: 0, y: -10, duration: 0.3,
        onComplete: () => { header.style.pointerEvents = 'none'; }
      });
    } else {
      header.style.pointerEvents = 'all';
      gsap.to(header, { opacity: 1, y: 0, duration: 0.4 });
    }

    document.querySelectorAll('[data-page]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.page === page);
    });

    // Update nav indicator
    updateNavIndicator(page);
  };

  const updateNavIndicator = (page) => {
    const indicator = $('navIndicator');
    const navDesktop = $('navDesktop');
    if (!indicator || !navDesktop) return;

    // Don't show indicator on landing or for the CTA button
    if (page === 'landing') {
      indicator.classList.remove('is-visible');
      return;
    }

    // Find the active non-CTA nav link
    const activeBtn = navDesktop.querySelector(`.nav-link:not(.nav-link--cta)[data-page="${page}"]`);
    if (!activeBtn) {
      indicator.classList.remove('is-visible');
      return;
    }

    const navRect = navDesktop.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const targetX = btnRect.left - navRect.left;
    const targetW = btnRect.width;

    indicator.classList.add('is-visible');

    gsap.to(indicator, {
      x: targetX,
      width: targetW,
      duration: 0.45,
      ease: 'power3.out',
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
    if (!['landing', 'identitas'].includes(currentPage)) return;
    if (wheelCooldown || isAnimating) return;
    const dir = e.deltaY > 30 ? 1 : e.deltaY < -30 ? -1 : 0;
    if (!dir) return;
    wheelCooldown = true;
    setTimeout(() => { wheelCooldown = false; }, 900);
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
      const bs = $('bottomSheet');
      if (bs && !bs.hidden) closeBottomSheet();
    }
  });

  // ═══════════════════════════════════════════════
  // PORTFOLIO RENDER
  // ═══════════════════════════════════════════════
  const getProjects = () =>
    Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];

  // ═══════════════════════════════════════════════
  // KARYA CAROUSEL (Pinned Phone + side-slide)
  // ═══════════════════════════════════════════════
  let karyaIndex = 0;
  let karyaAnimating = false;

  const initKaryaCarousel = () => {
    const projects = getProjects();
    if (!projects.length) return;

    const track    = $('karyaTrack');
    const dotsWrap = $('karyaDots');
    const iframe   = $('phoneIframe');
    const prevBtn  = $('karyaPrev');
    const nextBtn  = $('karyaNext');
    if (!track || !dotsWrap || !iframe) return;

    karyaIndex = 0;

    // Build slides
    track.innerHTML = projects.map((proj, i) => {
      const catLabel = CATEGORY_LABELS[proj.category] || proj.category;
      const num = String(i + 1).padStart(2, '0');
      const total = String(projects.length).padStart(2, '0');
      const stackHtml = proj.stack
        ? `<p class="karya-slide-stack">${escapeHtml(proj.stack)}</p>` : '';
      const linkHtml = proj.link
        ? `<a href="${escapeHtml(proj.link)}" target="_blank" rel="noopener noreferrer" class="karya-slide-link">
             Kunjungi Situs
             <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
           </a>` : '';
      return `
        <div class="karya-slide" data-index="${i}" aria-hidden="${i !== 0}">
          <span class="karya-slide-index">${num} / ${total}</span>
          <span class="karya-slide-tag">${escapeHtml(catLabel)} · ${escapeHtml(proj.year || '2026')}</span>
          <h3 class="karya-slide-title">${escapeHtml(proj.title)}</h3>
          <p class="karya-slide-role">${escapeHtml(proj.role)}</p>
          <p class="karya-slide-desc">${escapeHtml(proj.result)}</p>
          ${stackHtml}
          ${linkHtml}
        </div>`;
    }).join('');

    // Build dots
    dotsWrap.innerHTML = projects.map((_, i) =>
      `<button class="karya-dot${i === 0 ? ' is-active' : ''}" data-idx="${i}" aria-label="Proyek ${i + 1}"></button>`
    ).join('');

    // Set iframe src to first project
    iframe.src = projects[0].link || '';

    // Set track width
    track.style.width = `${projects.length * 100}%`;
    track.querySelectorAll('.karya-slide').forEach(s => {
      s.style.width = `${100 / projects.length}%`;
    });

    // Update arrows
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = projects.length <= 1;

    // Dot click
    dotsWrap.querySelectorAll('.karya-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.dataset.idx, 10);
        goToSlide(idx, idx > karyaIndex ? 1 : -1);
      });
    });

    prevBtn?.addEventListener('click', () => goToSlide(karyaIndex - 1, -1));
    nextBtn?.addEventListener('click', () => goToSlide(karyaIndex + 1, 1));

    // Swipe / drag
    let touchStartX = 0;
    const infoCol = document.querySelector('.karya-info-col');
    infoCol?.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    infoCol?.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goToSlide(karyaIndex + (diff > 0 ? 1 : -1), diff > 0 ? 1 : -1);
    }, { passive: true });
  };

  const goToSlide = (idx, dir) => {
    const projects = getProjects();
    if (karyaAnimating || idx < 0 || idx >= projects.length || idx === karyaIndex) return;
    karyaAnimating = true;

    const track    = $('karyaTrack');
    const iframe   = $('phoneIframe');
    const prevBtn  = $('karyaPrev');
    const nextBtn  = $('karyaNext');
    const slides   = track?.querySelectorAll('.karya-slide');
    const dots     = document.querySelectorAll('.karya-dot');
    const proj     = projects[idx];

    // Animate slide out
    const currentSlide = slides?.[karyaIndex];
    const nextSlide    = slides?.[idx];

    if (currentSlide && nextSlide) {
      // Position next slide off-screen
      gsap.set(nextSlide, { x: dir * 60, opacity: 0 });

      gsap.to(currentSlide, {
        x: dir * -60, opacity: 0,
        duration: 0.35, ease: 'power2.in',
        onComplete: () => {
          // Swap: hide current, show next
          gsap.set(currentSlide, { display: 'none' });
          gsap.set(nextSlide, { display: 'flex' });
          gsap.to(nextSlide, {
            x: 0, opacity: 1,
            duration: 0.45, ease: 'power3.out',
            onComplete: () => { karyaAnimating = false; }
          });
        }
      });
    } else {
      karyaAnimating = false;
    }

    // Switch iframe with fade
    if (iframe && proj.link) {
      const phone = iframe.closest('.phone-frame');
      gsap.to(iframe, {
        opacity: 0, duration: 0.25, ease: 'power2.in',
        onComplete: () => {
          iframe.src = proj.link;
          gsap.to(iframe, { opacity: 1, duration: 0.4, ease: 'power2.out', delay: 0.6 });
        }
      });
    }

    // Update dots
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));

    // Update arrows
    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.disabled = idx === projects.length - 1;

    // Update aria-hidden
    slides?.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== idx)));

    karyaIndex = idx;
  };

  // ═══════════════════════════════════════════════
  // PROJECT DETAIL MODAL (triggered by "Detail Proyek" button)
  // ═══════════════════════════════════════════════
  const closeProjectModal = () => {
    const modal = $('projectModal');
    if (!modal) return;
    gsap.to(modal.querySelector('.modal-dialog'), {
      opacity: 0, y: 20, scale: 0.97, duration: 0.28, ease: 'power2.in',
      onComplete: () => {
        modal.hidden = true;
        document.body.style.overflow = '';
      }
    });
  };

  // portfolioGrid tidak ada lagi — listener dihapus

  const openProjectModal = (proj) => {
    const modal = $('projectModal');
    if (!modal) return;

    $('modalCategory').textContent = CATEGORY_LABELS[proj.category] || proj.category;
    $('modalTitle').textContent    = proj.title;
    $('modalSummary').textContent  = `${proj.role} — ${proj.result}`;
    $('modalRole').textContent     = proj.role;
    $('modalResult').textContent   = proj.result;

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
  };

  $('modalClose')?.addEventListener('click', closeProjectModal);
  $('modalInquire')?.addEventListener('click', () => { closeProjectModal(); });
  $('projectModal')?.addEventListener('click', (e) => {
    if (e.target === $('projectModal')) closeProjectModal();
  });

  // ═══════════════════════════════════════════════
  // BOTTOM SHEET
  // ═══════════════════════════════════════════════
  const openBottomSheet = (proj) => {
    const sheet     = $('bottomSheet');
    const backdrop  = $('bottomSheetBackdrop');
    const bsContent = $('bsContent');
    if (!sheet || !backdrop) return;

    const catLabel = CATEGORY_LABELS[proj.category] || proj.category;
    $('bsCategory').textContent = catLabel;
    $('bsTitle').textContent    = proj.title;
    $('bsRole').textContent     = proj.role;
    $('bsResult').textContent   = proj.result;

    const preview = $('bsPreview');
    const img     = $('bsPreviewImg');
    if (preview && img) {
      if (proj.image) { img.src = proj.image; img.alt = proj.title; preview.hidden = false; }
      else preview.hidden = true;
    }

    const bsLink = $('bsLink');
    if (bsLink) {
      if (proj.link) { bsLink.href = proj.link; bsLink.hidden = false; }
      else bsLink.hidden = true;
    }

    if (bsContent) bsContent.hidden = false;
    sheet.dataset.currentId = proj.id;

    backdrop.hidden = false;
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
    gsap.fromTo(sheet, { y: '100%' }, { y: '0%', duration: 0.5, ease: 'power3.out' });
  };

  const closeBottomSheet = () => {
    const sheet   = $('bottomSheet');
    const backdrop = $('bottomSheetBackdrop');
    if (!sheet) return;

    gsap.to(sheet, {
      y: '100%',
      duration: 0.4,
      ease: 'power3.in',
      onComplete: () => {
        sheet.hidden = true;
        document.body.style.overflow = '';
      },
    });
    gsap.to(backdrop, {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => { if (backdrop) backdrop.hidden = true; },
    });
  };

  $('bottomSheetClose')?.addEventListener('click', closeBottomSheet);
  $('bottomSheetBackdrop')?.addEventListener('click', closeBottomSheet);

  // "Detail Lengkap" → buka modal
  $('bsDetailBtn')?.addEventListener('click', () => {
    const sheet = $('bottomSheet');
    const id = sheet?.dataset.currentId;
    if (!id) return;
    const proj = getProjects().find((p) => p.id === id);
    if (!proj) return;
    closeBottomSheet();
    setTimeout(() => openProjectModal(proj), 420);
  });

  // Klik thumbnail di bottom sheet → tutup sheet, navigate ke slide proyek itu
  $('bsPreviewImg')?.addEventListener('click', () => navigateFromSheet());
  $('bsTitle')?.addEventListener('click',      () => navigateFromSheet());

  const navigateFromSheet = () => {
    const sheet = $('bottomSheet');
    const id    = sheet?.dataset.currentId;
    if (!id) return;
    const projects = getProjects();
    const idx = projects.findIndex((p) => p.id === id);
    if (idx < 0) return;
    closeBottomSheet();
    // Navigasi ke halaman karya, lalu jump ke slide
    setTimeout(() => {
      if (currentPage !== 'karya') {
        goTo('karya');
        setTimeout(() => goToSlide(idx, idx > karyaIndex ? 1 : -1), 900);
      } else {
        goToSlide(idx, idx > karyaIndex ? 1 : -1);
      }
    }, 450);
  };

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
    status.textContent = `Terima kasih, ${escapeHtml(name)}! Pesan untuk layanan "${escapeHtml(service)}" telah dicatat.`;
    status.className = 'form-status is-success';
    $('contactForm').reset();
  });

  // ═══════════════════════════════════════════════
  // RESIZE — recalculate nav indicator
  // ═══════════════════════════════════════════════
  window.addEventListener('resize', () => {
    if (currentPage !== 'landing') updateNavIndicator(currentPage);
    if (activeLenis) activeLenis.resize();
    ScrollTrigger.refresh();
  });

  // ═══════════════════════════════════════════════
  // INIT
  // ═══════════════════════════════════════════════
  // Register GSAP plugins
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  showInitial();
  updateNav('landing');
  updateDots('landing');

})();

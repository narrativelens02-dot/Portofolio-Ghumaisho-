(() => {
  'use strict';

  const CATEGORY_LABELS = {
    'desain-grafis': 'Desain Grafis',
    'ui-ux': 'UI/UX Design',
    'web-dev': 'Web Development',
  };

  // 1. Mobile Navigation Toggle
  const navToggle = document.getElementById('navToggle');
  const navMobile = document.getElementById('navMobile');

  if (navToggle && navMobile) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navMobile.hidden = isOpen;
    });

    navMobile.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMobile.hidden = true;
      });
    });
  }

  // 2. Portfolio State & Rendering (from projects-data.js)
  const portfolioGrid = document.getElementById('portfolioGrid');
  const portfolioEmpty = document.getElementById('portfolioEmpty');
  const filterButtons = document.querySelectorAll('.filter-btn');
  let activeFilter = 'all';

  const getProjects = () =>
    Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const updateCounts = (projects) => {
    const counts = {
      all: projects.length,
      'desain-grafis': projects.filter((p) => p.category === 'desain-grafis').length,
      'ui-ux': projects.filter((p) => p.category === 'ui-ux').length,
      'web-dev': projects.filter((p) => p.category === 'web-dev').length,
    };

    document.querySelectorAll('[data-count]').forEach((el) => {
      const key = el.dataset.count;
      el.textContent = String(counts[key] ?? 0);
    });
  };

  const renderPortfolio = () => {
    if (!portfolioGrid || !portfolioEmpty) return;

    const projects = getProjects();
    updateCounts(projects);

    const filtered =
      activeFilter === 'all'
        ? projects
        : projects.filter((p) => p.category === activeFilter);

    portfolioEmpty.hidden = filtered.length > 0;

    if (filtered.length === 0) {
      portfolioGrid.innerHTML = '';
      return;
    }

    portfolioGrid.innerHTML = filtered
      .map((proj) => {
        const catLabel = CATEGORY_LABELS[proj.category] || proj.category;
        const mediaHtml = proj.image
          ? `<img src="${proj.image}" alt="${escapeHtml(proj.title)}" class="project-thumb" />`
          : `<div class="project-thumb-placeholder">${escapeHtml(catLabel.toUpperCase())}</div>`;

        const extLinkHtml = proj.link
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
                <div>
                  <dt>Peran</dt>
                  <dd>${escapeHtml(proj.role)}</dd>
                </div>
                <div>
                  <dt>Hasil</dt>
                  <dd>${escapeHtml(proj.result)}</dd>
                </div>
              </dl>
              <div class="project-footer">
                <button type="button" class="project-link btn-detail" data-id="${escapeHtml(proj.id)}">
                  Detail Proyek
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                </button>
                ${extLinkHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });
      renderPortfolio();
    });
  });

  // 3. Project Detail Modal
  const projectModal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalSummary = document.getElementById('modalSummary');
  const modalRole = document.getElementById('modalRole');
  const modalResult = document.getElementById('modalResult');
  const modalExternalLink = document.getElementById('modalExternalLink');
  const modalInquire = document.getElementById('modalInquire');
  const modalPreview = document.getElementById('modalPreview');
  const modalPreviewImg = document.getElementById('modalPreviewImg');

  const closeProjectModal = () => {
    if (!projectModal) return;
    projectModal.hidden = true;
    document.body.style.overflow = '';
  };

  portfolioGrid?.addEventListener('click', (event) => {
    const detailBtn = event.target.closest('.btn-detail');
    if (!detailBtn) return;

    const proj = getProjects().find((p) => p.id === detailBtn.dataset.id);
    if (!proj || !projectModal) return;

    modalCategory.textContent = CATEGORY_LABELS[proj.category] || proj.category;
    modalTitle.textContent = proj.title;
    modalSummary.textContent = `${proj.role} — ${proj.result}`;
    modalRole.textContent = proj.role;
    modalResult.textContent = proj.result;

    // Features list
    const modalFeatures = document.getElementById('modalFeatures');
    const modalFeaturesWrap = document.getElementById('modalFeaturesWrap');
    if (modalFeatures && modalFeaturesWrap) {
      if (proj.features && proj.features.length > 0) {
        modalFeatures.innerHTML = proj.features
          .map((f) => `<li>${escapeHtml(f)}</li>`)
          .join('');
        modalFeaturesWrap.hidden = false;
      } else {
        modalFeaturesWrap.hidden = true;
      }
    }

    // Stack
    const modalStack = document.getElementById('modalStack');
    const modalStackWrap = document.getElementById('modalStackWrap');
    if (modalStack && modalStackWrap) {
      if (proj.stack) {
        modalStack.textContent = proj.stack;
        modalStackWrap.hidden = false;
      } else {
        modalStackWrap.hidden = true;
      }
    }

    if (proj.image && modalPreview && modalPreviewImg) {
      modalPreviewImg.src = proj.image;
      modalPreviewImg.alt = proj.title;
      modalPreview.hidden = false;
    } else if (modalPreview) {
      modalPreview.hidden = true;
    }

    if (proj.link) {
      modalExternalLink.href = proj.link;
      modalExternalLink.hidden = false;
    } else {
      modalExternalLink.hidden = true;
    }

    projectModal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  });

  modalClose?.addEventListener('click', closeProjectModal);
  modalInquire?.addEventListener('click', closeProjectModal);
  projectModal?.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && projectModal && !projectModal.hidden) {
      closeProjectModal();
    }
  });

  // 4. Contact Form Handling
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = document.getElementById('senderName')?.value.trim();
      const email = document.getElementById('senderEmail')?.value.trim();
      const service = document.getElementById('serviceType')?.value;
      const message = document.getElementById('senderMessage')?.value.trim();

      if (!name || !email || !message) {
        formStatus.textContent = 'Mohon lengkapi nama, email, dan pesan singkat Anda.';
        formStatus.className = 'form-status is-error';
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        formStatus.textContent = 'Format alamat email belum valid.';
        formStatus.className = 'form-status is-error';
        return;
      }

      formStatus.textContent = `Terima kasih, ${name}! Pesan untuk layanan "${service}" telah dicatat dan akan segera ditindaklanjuti.`;
      formStatus.className = 'form-status is-success';
      contactForm.reset();
    });
  }

  // Initial render
  renderPortfolio();
})();

(function () {
  'use strict';

  const FALLBACK_PORTFOLIO = {
    profile: {
      resumePdfPath: '/assets/resume/Adhish_Vigneshwer_Resume.pdf',
      githubUrl: 'https://github.com/adhishvigneshwer-cyber'
    },
    projects: [
      {
        id: 1,
        slug: 'noiseguard-dashboard',
        title: 'NoiseGuard Dashboard',
        category: 'IoT and Embedded Systems',
        summary:
          'Environmental noise-monitoring system with configurable decibel thresholds, duration-based detection, and Telegram alerts.',
        description:
          'An intelligent environmental noise-monitoring system designed to measure sound levels and identify prolonged noise pollution. The system uses configurable decibel thresholds and duration-based detection to reduce false alerts and provide timely notifications.',
        technologies: ['ESP32', 'INMP441 Microphone', 'IoT', 'Telegram Bot', 'Python'],
        features: [
          'Real-time noise monitoring.',
          'Decibel threshold configuration.',
          'Duration-based noise detection.',
          'Telegram notifications.',
          'Environmental noise tracking.'
        ],
        github_url: 'https://github.com/adhishvigneshwer-cyber',
        live_url: null,
        image_url: '/assets/images/noiseguard-preview.svg'
      },
      {
        id: 2,
        slug: 'furnishing-ar',
        title: 'FurnishingAR',
        category: 'Augmented Reality Application',
        summary:
          'Smartphone AR home design system for visualizing and arranging virtual 3D furniture in real-world rooms.',
        description:
          'An Augmented Reality Home Design System that allows users to visualize and arrange virtual furniture in real-world environments using smartphone AR technology.',
        technologies: ['Unity', 'AR Foundation', 'Android', '3D Modelling'],
        features: [
          'Real-world furniture placement.',
          'Interactive 3D furniture visualization.',
          'AR-based room visualization.',
          'Real-time object positioning.'
        ],
        github_url: 'https://github.com/adhishvigneshwer-cyber',
        live_url: null,
        image_url: '/assets/images/furnishingar-preview.svg'
      }
    ],
    internships: [
      {
        id: 1,
        organization: 'Thiranex EduTech LLP',
        position: 'Full Stack Development Intern',
        duration: 'December 2026 – January 2027',
        domain: 'Full Stack Development',
        description:
          'Full Stack Development internship focused on building responsive web interfaces, backend APIs, and database-driven application features.',
        responsibilities: [
          'Developing responsive frontend interfaces using HTML, CSS, JavaScript, and React.',
          'Building and integrating backend RESTful endpoints with Node.js and databases.',
          'Collaborating on end-to-end feature implementation, testing, and version control using Git and GitHub.'
        ],
        technologies: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL', 'MongoDB', 'Git'],
        certificate_url: null
      }
    ],
    certifications: []
  };

  let state = {
    portfolio: FALLBACK_PORTFOLIO,
    activeCategory: 'all',
    formLoadedAt: Date.now()
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function setupNavigation() {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('navMenu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navLinks = Array.from(menu.querySelectorAll('a[href^="#"]'));

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => spy.observe(sec));
  }

  function setupRevealAnimations() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    items.forEach((item) => observer.observe(item));
  }

  function setupCodeTabs() {
    const tabs = document.querySelectorAll('[data-code-tab]');
    const profilePane = document.getElementById('codeTabProfile');
    const focusPane = document.getElementById('codeTabFocus');
    if (!tabs.length || !profilePane || !focusPane) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-code-tab');
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        profilePane.classList.toggle('is-hidden', target !== 'profile');
        focusPane.classList.toggle('is-hidden', target !== 'focus');
      });
    });
  }

  function openModal(title, contentBuilder) {
    const modal = document.getElementById('previewModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    if (!modal || !modalTitle || !modalBody) return;

    modalTitle.textContent = title;
    modalBody.innerHTML = '';
    contentBuilder(modalBody);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('previewModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  function setupModal() {
    const modal = document.getElementById('previewModal');
    const closeBtn = document.getElementById('modalCloseBtn');
    if (!modal) return;

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target && e.target.getAttribute('data-close-modal') === 'true') {
        closeModal();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  function openProjectModal(project) {
    openModal(project.title, (container) => {
      if (project.image_url) {
        const img = el('img');
        img.src = project.image_url;
        img.alt = `${project.title} preview`;
        img.style.borderRadius = '10px';
        img.style.marginBottom = '1rem';
        img.style.border = '1px solid var(--border)';
        container.appendChild(img);
      }

      const category = el('p', 'cert-card__issuer', project.category);
      category.style.marginTop = '0';
      container.appendChild(category);

      const desc = el('p', '', project.description);
      desc.style.color = 'var(--text-soft)';
      container.appendChild(desc);

      if (Array.isArray(project.features) && project.features.length) {
        const featHeading = el('h4', '', 'Key Features');
        featHeading.style.marginBottom = '0.4rem';
        container.appendChild(featHeading);

        const list = el('ul', 'project-card__features');
        project.features.forEach((f) => list.appendChild(el('li', '', f)));
        container.appendChild(list);
      }

      if (Array.isArray(project.technologies) && project.technologies.length) {
        const techHeading = el('h4', '', 'Technologies Used');
        techHeading.style.marginTop = '1rem';
        techHeading.style.marginBottom = '0.5rem';
        container.appendChild(techHeading);

        const tags = el('ul', 'tag-list');
        project.technologies.forEach((t) => tags.appendChild(el('li', 'tag', t)));
        container.appendChild(tags);
      }

      if (project.github_url) {
        const actions = el('div', 'project-card__footer');
        actions.style.marginTop = '1.25rem';
        const ghLink = el('a', 'btn btn--primary btn--sm', 'View on GitHub');
        ghLink.href = project.github_url;
        ghLink.target = '_blank';
        ghLink.rel = 'noopener noreferrer';
        actions.appendChild(ghLink);
        container.appendChild(actions);
      }
    });
  }

  function openCertificateModal(cert) {
    openModal(cert.title || 'Certificate Preview', (container) => {
      const meta = el(
        'p',
        'cert-card__meta',
        `${cert.issuer || ''}${cert.completion_date ? ` • ${cert.completion_date}` : ''}`
      );
      meta.style.marginBottom = '1rem';
      container.appendChild(meta);

      if (cert.credential_id) {
        const cred = el('p', 'cert-card__meta', `Credential ID: ${cert.credential_id}`);
        cred.style.marginBottom = '1rem';
        container.appendChild(cred);
      }

      if (cert.preview_url) {
        const isPdf = cert.preview_type === 'pdf' || /\.pdf($|\?)/i.test(cert.preview_url);
        if (isPdf) {
          const frame = document.createElement('iframe');
          frame.src = cert.preview_url;
          frame.title = `${cert.title} PDF preview`;
          frame.className = 'modal__preview-frame';
          container.appendChild(frame);
        } else {
          const img = document.createElement('img');
          img.src = cert.preview_url;
          img.alt = `${cert.title} certificate`;
          img.style.borderRadius = '10px';
          img.style.border = '1px solid var(--border)';
          container.appendChild(img);
        }
      } else {
        const note = el(
          'p',
          'cert-card__meta',
          'No preview file attached yet. Add a PDF or image in public/assets/certificates/ and link its URL.'
        );
        container.appendChild(note);
      }

      if (cert.verification_url) {
        const wrap = el('div', 'cert-card__actions');
        wrap.style.marginTop = '1rem';
        const verify = el('a', 'btn btn--primary btn--sm', 'Open Verification Link');
        verify.href = cert.verification_url;
        verify.target = '_blank';
        verify.rel = 'noopener noreferrer';
        wrap.appendChild(verify);
        container.appendChild(wrap);
      }
    });
  }

  function renderProjectFilters(projects) {
    const bar = document.getElementById('projectFilters');
    if (!bar) return;

    const categories = ['all', ...new Set(projects.map((p) => p.category).filter(Boolean))];
    bar.innerHTML = '';

    categories.forEach((cat) => {
      const btn = el(
        'button',
        `filter-btn${state.activeCategory === cat ? ' is-active' : ''}`,
        cat === 'all' ? 'All' : cat
      );
      btn.type = 'button';
      btn.addEventListener('click', () => {
        state.activeCategory = cat;
        renderProjectFilters(projects);
        renderProjects(projects);
      });
      bar.appendChild(btn);
    });
  }

  function renderProjects(projects) {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    const filtered =
      state.activeCategory === 'all'
        ? projects
        : projects.filter((p) => p.category === state.activeCategory);

    grid.innerHTML = '';

    filtered.forEach((project) => {
      const card = el('article', 'project-card glass');

      const media = el('div', 'project-card__media');
      if (project.image_url) {
        const img = document.createElement('img');
        img.src = project.image_url;
        img.alt = `${project.title} visual showcase`;
        img.loading = 'lazy';
        media.appendChild(img);
      }
      media.appendChild(el('span', 'project-card__category', project.category));
      card.appendChild(media);

      const body = el('div', 'project-card__body');
      body.appendChild(el('h3', 'project-card__title', project.title));
      body.appendChild(el('p', 'project-card__desc', project.description));

      if (Array.isArray(project.features) && project.features.length) {
        const features = el('ul', 'project-card__features');
        project.features.forEach((feat) => features.appendChild(el('li', '', feat)));
        body.appendChild(features);
      }

      if (Array.isArray(project.technologies) && project.technologies.length) {
        const tags = el('ul', 'tag-list');
        project.technologies.forEach((tech) => tags.appendChild(el('li', 'tag', tech)));
        body.appendChild(tags);
      }

      const footer = el('div', 'project-card__footer');
      if (project.github_url) {
        const ghBtn = el('a', 'btn btn--secondary btn--sm', 'GitHub');
        ghBtn.href = project.github_url;
        ghBtn.target = '_blank';
        ghBtn.rel = 'noopener noreferrer';
        footer.appendChild(ghBtn);
      }

      const detailsBtn = el('button', 'btn btn--primary btn--sm', 'Project Details');
      detailsBtn.type = 'button';
      detailsBtn.addEventListener('click', () => openProjectModal(project));
      footer.appendChild(detailsBtn);

      body.appendChild(footer);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function renderInternships(internships) {
    const list = document.getElementById('experienceList');
    if (!list) return;
    list.innerHTML = '';

    internships.forEach((item) => {
      const card = el('article', 'exp-card glass');

      const top = el('div', 'exp-card__top');
      const left = el('div');
      left.appendChild(el('span', 'timeline__badge', item.domain || 'Internship'));
      left.appendChild(el('h3', 'exp-card__title', item.position));
      left.appendChild(el('p', 'exp-card__org', item.organization));

      const right = el('div', 'exp-card__meta');
      right.appendChild(el('strong', '', item.duration));
      right.appendChild(el('span', '', 'Internship Experience'));

      top.appendChild(left);
      top.appendChild(right);
      card.appendChild(top);

      if (item.description) {
        const desc = el('p', '', item.description);
        desc.style.color = 'var(--text-soft)';
        desc.style.marginTop = '0';
        card.appendChild(desc);
      }

      if (Array.isArray(item.responsibilities) && item.responsibilities.length) {
        const ul = el('ul', 'exp-card__list');
        item.responsibilities.forEach((resp) => ul.appendChild(el('li', '', resp)));
        card.appendChild(ul);
      }

      if (Array.isArray(item.technologies) && item.technologies.length) {
        const tags = el('ul', 'tag-list');
        item.technologies.forEach((t) => tags.appendChild(el('li', 'tag', t)));
        card.appendChild(tags);
      }

      const certSlot = el('div', 'exp-card__cert-slot');
      if (item.certificate_url) {
        certSlot.appendChild(el('span', '', 'Internship Completion Certificate attached.'));
        const btn = el('button', 'btn btn--secondary btn--sm', 'View Certificate');
        btn.type = 'button';
        btn.addEventListener('click', () =>
          openCertificateModal({
            title: `${item.position} — ${item.organization}`,
            issuer: item.organization,
            completion_date: item.duration,
            preview_url: item.certificate_url
          })
        );
        certSlot.appendChild(btn);
      } else {
        certSlot.appendChild(
          el(
            'span',
            '',
            'Internship Completion Certificate slot: add your certificate file under public/assets/certificates/ and set certificate_url in the database.'
          )
        );
      }
      card.appendChild(certSlot);

      list.appendChild(card);
    });
  }

  function renderCertifications(certifications) {
    const grid = document.getElementById('certificationsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    if (!Array.isArray(certifications) || certifications.length === 0) {
      const empty = el('article', 'cert-card cert-card--empty glass');
      empty.appendChild(el('span', 'cert-card__issuer', 'DATABASE READY // 0 CERTIFICATES LISTED'));
      empty.appendChild(el('h3', 'cert-card__title', 'Verified Certificates Will Appear Here'));
      empty.appendChild(
        el(
          'p',
          'cert-card__meta',
          'No placeholder or synthetic certificates are displayed. Once you upload certificate PDFs/images to public/assets/certificates/ and insert them into PostgreSQL (or POST /api/certifications), each credential card renders automatically with Title, Issuing Organization, Completion Date, Credential ID, Verification Link, and View Certificate preview.'
        )
      );
      grid.appendChild(empty);
      return;
    }

    certifications.forEach((cert) => {
      const card = el('article', 'cert-card glass');
      card.appendChild(el('span', 'cert-card__issuer', cert.issuer));
      card.appendChild(el('h3', 'cert-card__title', cert.title));
      card.appendChild(el('p', 'cert-card__meta', `Completed: ${cert.completion_date}`));
      if (cert.credential_id) {
        card.appendChild(el('p', 'cert-card__meta', `Credential ID: ${cert.credential_id}`));
      }

      const actions = el('div', 'cert-card__actions');
      const viewBtn = el('button', 'btn btn--primary btn--sm', 'View Certificate');
      viewBtn.type = 'button';
      viewBtn.addEventListener('click', () => openCertificateModal(cert));
      actions.appendChild(viewBtn);

      if (cert.verification_url) {
        const verifyLink = el('a', 'btn btn--secondary btn--sm', 'Verify');
        verifyLink.href = cert.verification_url;
        verifyLink.target = '_blank';
        verifyLink.rel = 'noopener noreferrer';
        actions.appendChild(verifyLink);
      }

      card.appendChild(actions);
      grid.appendChild(card);
    });
  }

  async function handleResumeDownload() {
    const pdfPath =
      (state.portfolio.profile && state.portfolio.profile.resumePdfPath) ||
      '/assets/resume/Adhish_Vigneshwer_Resume.pdf';

    try {
      const res = await fetch(pdfPath, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('pdf')) {
        const a = document.createElement('a');
        a.href = pdfPath;
        a.download = 'Adhish_Vigneshwer_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        return;
      }
    } catch (_err) {
      // Static file check failed or running via file://; fall back to printable ATS resume
    }

    const resumeSec = document.getElementById('resume');
    if (resumeSec) {
      resumeSec.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(() => window.print(), 350);
  }

  function setupResumeButtons() {
    document.querySelectorAll('.js-download-resume').forEach((btn) => {
      btn.addEventListener('click', handleResumeDownload);
    });

    const printBtn = document.getElementById('printResumeBtn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
  }

  function setupContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const statusEl = document.getElementById('contactStatus');
    const submitBtn = document.getElementById('contactSubmitBtn');

    function setError(id, msg) {
      const node = document.getElementById(id);
      if (node) node.textContent = msg;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      setError('errorName', '');
      setError('errorEmail', '');
      setError('errorSubject', '');
      setError('errorMessage', '');
      statusEl.textContent = '';
      statusEl.className = 'form-status';

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();
      const website = form.website ? form.website.value : '';

      let valid = true;
      if (name.length < 2) {
        setError('errorName', 'Please enter your name (at least 2 characters).');
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setError('errorEmail', 'Please enter a valid email address.');
        valid = false;
      }
      if (subject.length < 3) {
        setError('errorSubject', 'Please enter a subject (at least 3 characters).');
        valid = false;
      }
      if (message.length < 10) {
        setError('errorMessage', 'Please enter a message (at least 10 characters).');
        valid = false;
      }
      if (!valid) return;

      submitBtn.disabled = true;
      submitBtn.querySelector('span').textContent = 'Sending...';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            subject,
            message,
            website,
            formLoadedAt: state.formLoadedAt
          })
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not send message.');
        }

        statusEl.textContent = data.message || 'Message sent successfully!';
        statusEl.className = 'form-status form-status--ok';
        form.reset();
        state.formLoadedAt = Date.now();
      } catch (err) {
        statusEl.textContent =
          err.message ||
          'Backend server is offline. Start the Express server (`npm start`) to submit messages.';
        statusEl.className = 'form-status form-status--err';
      } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('span').textContent = 'Send Message';
      }
    });
  }

  async function loadPortfolioData() {
    try {
      const res = await fetch('/api/portfolio');
      if (res.ok) {
        const payload = await res.json();
        if (payload && Array.isArray(payload.projects)) {
          state.portfolio = payload;
        }
      }
    } catch (_err) {
      // Gracefully use FALLBACK_PORTFOLIO when opened statically without Express
    }

    renderProjectFilters(state.portfolio.projects);
    renderProjects(state.portfolio.projects);
    renderInternships(state.portfolio.internships || []);
    renderCertifications(state.portfolio.certifications || []);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const yearNode = document.getElementById('currentYear');
    if (yearNode) yearNode.textContent = String(new Date().getFullYear());

    setupNavigation();
    setupRevealAnimations();
    setupCodeTabs();
    setupModal();
    setupResumeButtons();
    setupContactForm();
    loadPortfolioData();
  });
})();

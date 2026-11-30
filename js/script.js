/* ==========================================================================
   Nexus — Custom JavaScript
   ========================================================================== */
(function () {
  'use strict';

  /** Backend base URL. Empty string = same origin (recommended). */
  const API_BASE = window.NEXUS_API_BASE || '';

  const html = document.documentElement;
  const STORAGE_KEY = 'nexus-theme';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* 1. Theme                                                            */
  /* ------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = themeToggle ? themeToggle.querySelector('i') : null;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const osDark = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(theme, persist) {
    const isDark = theme === 'dark';
    html.classList.toggle('dark', isDark);
    if (themeIcon) themeIcon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0f172a' : '#4361ee');
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, theme); } catch (_) { }
    }
  }

  applyTheme(html.classList.contains('dark') ? 'dark' : 'light', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyTheme(html.classList.contains('dark') ? 'light' : 'dark', true);
    });
  }

  osDark.addEventListener('change', function (e) {
    let stored = null;
    try { stored = localStorage.getItem(STORAGE_KEY); } catch (_) { }
    if (!stored) applyTheme(e.matches ? 'dark' : 'light', false);
  });

  /* ------------------------------------------------------------------ */
  /* 2. Mobile menu                                                      */
  /* ------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function setMenu(open) {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.toggle('hidden', !open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    const icon = menuToggle.querySelector('i');
    if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('click', function (e) {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Sticky header                                                    */
  /* ------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  if (header) {
    let ticking = false;
    function updateHeader() {
      header.classList.toggle('scrolled', window.scrollY > 12);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(updateHeader); ticking = true; }
    }, { passive: true });
    updateHeader();
  }

  /* ------------------------------------------------------------------ */
  /* 4. Back to top                                                      */
  /* ------------------------------------------------------------------ */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    let ticking = false;
    function updateBackToTop() {
      backToTop.classList.toggle('is-visible', window.scrollY > 400);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(updateBackToTop); ticking = true; }
    }, { passive: true });
    updateBackToTop();

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Scroll reveal                                                    */
  /* ------------------------------------------------------------------ */
  const faders = document.querySelectorAll('.fade-in');
  if ('IntersectionObserver' in window && faders.length) {
    const io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    faders.forEach(function (el) { io.observe(el); });
  } else {
    faders.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ------------------------------------------------------------------ */
  /* 6. Stat counters                                                    */
  /* ------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.stat-number');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    if (Number.isNaN(target)) return;
    if (reduceMotion) { el.textContent = String(target); return; }
    const duration = 1800;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && counters.length) {
    const io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCounter(entry.target); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { io.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-count') || '0'; });
  }

  /* ------------------------------------------------------------------ */
  /* 7. Smooth anchors                                                   */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();

      const offset = (header ? header.offsetHeight : 0) + 12;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });

      if (mobileMenu && !mobileMenu.classList.contains('hidden')) setMenu(false);
      if (history.replaceState) history.replaceState(null, '', href);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 8. Active nav link                                                  */
  /* ------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('[data-nav-link]');
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  function updateActiveLink() {
    if (!sections.length) return;
    const offset = (header ? header.offsetHeight : 0) + 40;
    const pos = window.scrollY + offset;
    let currentId = '';
    sections.forEach(function (sec) { if (sec.offsetTop <= pos) currentId = sec.id; });
    navLinks.forEach(function (link) {
      const isActive = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  if (sections.length && navLinks.length) {
    let ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () { updateActiveLink(); ticking = false; });
        ticking = true;
      }
    }, { passive: true });
    updateActiveLink();
  }

  /* ------------------------------------------------------------------ */
  /* 9. Toast system                                                     */
  /* ------------------------------------------------------------------ */
  const toastContainer = document.getElementById('toastContainer');

  function showToast(message, type) {
    if (!toastContainer) return;
    type = type || 'info';

    const iconMap = {
      success: 'fa-solid fa-circle-check',
      error: 'fa-solid fa-circle-exclamation',
      info: 'fa-solid fa-circle-info'
    };

    const el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.innerHTML =
      '<i class="' + (iconMap[type] || iconMap.info) + '" aria-hidden="true"></i>' +
      '<span>' + message + '</span>';
    toastContainer.appendChild(el);

    setTimeout(function () {
      el.classList.add('is-leaving');
      el.addEventListener('animationend', function () { el.remove(); });
    }, 4000);
  }

  /* ------------------------------------------------------------------ */
  /* 10. Form helpers                                                    */
  /* ------------------------------------------------------------------ */
  async function postJSON(endpoint, payload) {
    const res = await fetch(API_BASE + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    let data = null;
    try { data = await res.json(); } catch (_) { }
    if (!res.ok) {
      const msg = (data && data.message) || 'Request failed. Please try again.';
      throw new Error(msg);
    }
    return data || { ok: true, message: 'Done.' };
  }

  function setStatus(el, text, tone) {
    if (!el) return;
    el.textContent = text;
    el.className = 'mt-4 min-h-[1.25rem] text-sm font-medium ' +
      (tone === 'success'
        ? 'text-emerald-600 dark:text-emerald-400'
        : tone === 'error'
          ? 'text-rose-600 dark:text-rose-400'
          : 'text-slate-500 dark:text-slate-400');
  }

  /* ------------------------------------------------------------------ */
  /* 11. Contact form → POST /api/contact                                */
  /* ------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');
  const contactSubmit = document.getElementById('contactSubmit');

  if (contactForm && contactSubmit) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const payload = {
        name: (contactForm.name.value || '').trim(),
        email: (contactForm.email.value || '').trim(),
        subject: (contactForm.subject.value || '').trim(),
        message: (contactForm.message.value || '').trim()
      };

      if (payload.name.length < 2) {
        setStatus(contactStatus, 'Please enter your name.', 'error');
        contactForm.name.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        setStatus(contactStatus, 'Please enter a valid email address.', 'error');
        contactForm.email.focus();
        return;
      }
      if (payload.message.length < 10) {
        setStatus(contactStatus, 'Message should be at least 10 characters.', 'error');
        contactForm.message.focus();
        return;
      }

      contactSubmit.disabled = true;
      contactSubmit.classList.add('is-loading');
      setStatus(contactStatus, 'Sending…', 'info');

      try {
        const data = await postJSON('/api/contact', payload);
        setStatus(contactStatus, data.message || 'Message sent.', 'success');
        showToast(data.message || 'Message sent. We will be in touch.', 'success');
        contactForm.reset();
      } catch (err) {
        setStatus(contactStatus, err.message || 'Could not send message.', 'error');
        showToast(err.message || 'Could not send message.', 'error');
      } finally {
        contactSubmit.disabled = false;
        contactSubmit.classList.remove('is-loading');
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 12. Newsletter form → POST /api/subscribe                           */
  /* ------------------------------------------------------------------ */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterStatus = document.getElementById('newsletterStatus');
  const newsletterSubmit = document.getElementById('newsletterSubmit');
  const newsletterEmail = document.getElementById('newsletterEmail');

  if (newsletterForm && newsletterEmail && newsletterSubmit) {
    newsletterForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const email = (newsletterEmail.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        newsletterStatus.textContent = 'Please enter a valid email address.';
        newsletterStatus.className = 'mt-3 min-h-[1.25rem] text-sm font-medium text-rose-200';
        newsletterEmail.setAttribute('aria-invalid', 'true');
        newsletterEmail.focus();
        return;
      }
      newsletterEmail.removeAttribute('aria-invalid');

      newsletterSubmit.disabled = true;
      newsletterSubmit.classList.add('is-loading');
      newsletterSubmit.querySelector('.btn-label').textContent = 'Subscribing…';
      newsletterStatus.textContent = '';
      newsletterStatus.className = 'mt-3 min-h-[1.25rem] text-sm font-medium';

      try {
        const data = await postJSON('/api/subscribe', { email: email });
        newsletterStatus.textContent = data.message || 'Subscribed.';
        newsletterStatus.className = 'mt-3 min-h-[1.25rem] text-sm font-medium text-emerald-200';
        showToast(data.message || 'You are subscribed.', 'success');
        newsletterForm.reset();
      } catch (err) {
        newsletterStatus.textContent = err.message || 'Could not subscribe.';
        newsletterStatus.className = 'mt-3 min-h-[1.25rem] text-sm font-medium text-rose-200';
        showToast(err.message || 'Could not subscribe.', 'error');
      } finally {
        newsletterSubmit.disabled = false;
        newsletterSubmit.classList.remove('is-loading');
        newsletterSubmit.querySelector('.btn-label').textContent = 'Subscribe';
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 13. Footer year                                                     */
  /* ------------------------------------------------------------------ */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
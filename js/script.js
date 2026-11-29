/* ==========================================================================
   Nexus — Custom JavaScript
   ========================================================================== */
(function () {
  'use strict';

  const html = document.documentElement;
  const STORAGE_KEY = 'nexus-theme';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* 1. Theme toggle                                                     */
  /* ------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = themeToggle ? themeToggle.querySelector('i') : null;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const osDark = window.matchMedia('(prefers-color-scheme: dark)');

  function applyTheme(theme, persist) {
    const isDark = theme === 'dark';
    html.classList.toggle('dark', isDark);

    if (themeIcon) {
      themeIcon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }

    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0f172a' : '#4361ee');
    }

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (_) {
        /* storage may be blocked */
      }
    }
  }

  // Sync UI with whatever the pre-paint script decided.
  applyTheme(html.classList.contains('dark') ? 'dark' : 'light', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const next = html.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  // Follow OS preference only when the user hasn't made an explicit choice.
  osDark.addEventListener('change', function (e) {
    let stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch (_) {}
    if (!stored) {
      applyTheme(e.matches ? 'dark' : 'light', false);
    }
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
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenu(!isOpen);
    });

    // Click outside to close
    document.addEventListener('click', function (e) {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        setMenu(false);
      }
    });

    // Escape to close
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });

    // Auto-close when crossing into desktop layout
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    desktopQuery.addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Sticky header shadow                                             */
  /* ------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');

  if (header) {
    let headerTicking = false;
    function updateHeader() {
      header.classList.toggle('scrolled', window.scrollY > 12);
      headerTicking = false;
    }
    window.addEventListener(
      'scroll',
      function () {
        if (!headerTicking) {
          window.requestAnimationFrame(updateHeader);
          headerTicking = true;
        }
      },
      { passive: true }
    );
    updateHeader();
  }

  /* ------------------------------------------------------------------ */
  /* 4. Back-to-top button                                               */
  /* ------------------------------------------------------------------ */
  const backToTop = document.getElementById('backToTop');

  if (backToTop) {
    let topTicking = false;
    function updateBackToTop() {
      backToTop.classList.toggle('is-visible', window.scrollY > 400);
      topTicking = false;
    }
    window.addEventListener(
      'scroll',
      function () {
        if (!topTicking) {
          window.requestAnimationFrame(updateBackToTop);
          topTicking = true;
        }
      },
      { passive: true }
    );
    updateBackToTop();

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Scroll-reveal                                                    */
  /* ------------------------------------------------------------------ */
  const faders = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window && faders.length) {
    const fadeIO = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    faders.forEach(function (el) {
      fadeIO.observe(el);
    });
  } else {
    faders.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ------------------------------------------------------------------ */
  /* 6. Animated stat counters                                           */
  /* ------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.stat-number');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    if (Number.isNaN(target)) return;

    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }

    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutQuart
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && counters.length) {
    const counterIO = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(function (c) {
      counterIO.observe(c);
    });
  } else {
    counters.forEach(function (c) {
      c.textContent = c.getAttribute('data-count') || '0';
    });
  }

  /* ------------------------------------------------------------------ */
  /* 7. Smooth anchor scrolling with header offset                       */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const offset = (header ? header.offsetHeight : 0) + 12;
      const top =
        target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({
        top: top,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });

      // Close the mobile menu if it's open
      if (
        mobileMenu &&
        !mobileMenu.classList.contains('hidden') &&
        menuToggle
      ) {
        setMenu(false);
      }

      // Update URL without jumping
      if (history.replaceState) {
        history.replaceState(null, '', href);
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /* 8. Active nav link on scroll                                        */
  /* ------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll('[data-nav-link]');
  const sections = Array.from(
    document.querySelectorAll('main section[id], footer[id]')
  );

  function updateActiveLink() {
    if (!sections.length) return;

    const offset = (header ? header.offsetHeight : 0) + 40;
    const scrollPos = window.scrollY + offset;

    let currentId = '';
    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    });

    navLinks.forEach(function (link) {
      const isActive = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if (sections.length && navLinks.length) {
    let activeTicking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (!activeTicking) {
          window.requestAnimationFrame(function () {
            updateActiveLink();
            activeTicking = false;
          });
          activeTicking = true;
        }
      },
      { passive: true }
    );
    updateActiveLink();
  }

  /* ------------------------------------------------------------------ */
  /* 9. Newsletter form                                                  */
  /* ------------------------------------------------------------------ */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterStatus = document.getElementById('newsletterStatus');
  const newsletterEmail = document.getElementById('newsletterEmail');

  if (newsletterForm && newsletterEmail && newsletterStatus) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const email = newsletterEmail.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        newsletterStatus.textContent = 'Please enter a valid email address.';
        newsletterStatus.className =
          'mt-3 min-h-[1.25rem] text-sm font-medium text-rose-200';
        newsletterEmail.setAttribute('aria-invalid', 'true');
        newsletterEmail.focus();
        return;
      }

      newsletterEmail.removeAttribute('aria-invalid');
      newsletterStatus.textContent = 'Thanks! You are subscribed. 🎉';
      newsletterStatus.className =
        'mt-3 min-h-[1.25rem] text-sm font-medium text-emerald-200';
      newsletterForm.reset();

      // Replace this with a real request to your backend, e.g.:
      // fetch('/api/subscribe', { method: 'POST', body: new FormData(newsletterForm) });
    });
  }

  /* ------------------------------------------------------------------ */
  /* 10. Footer year                                                     */
  /* ------------------------------------------------------------------ */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
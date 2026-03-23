(() => {
  'use strict';

  // ── Navigation: Sticky + Scroll Effect ──────────────────────────────

  const initNavScroll = () => {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    let ticking = false;
    const SCROLL_THRESHOLD = 50;

    const updateNav = () => {
      if (window.scrollY > SCROLL_THRESHOLD) {
        nav.classList.add('nav--scrolled');
      } else {
        nav.classList.remove('nav--scrolled');
      }
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateNav);
        ticking = true;
      }
    }, { passive: true });

    // Set correct state on load
    updateNav();
  };

  // ── Navigation: Active Section Highlighting ─────────────────────────

  const initActiveSection = () => {
    const sections = document.querySelectorAll(
      '#about, #skills, #experience, #education, #languages, #interests, #contact'
    );
    const navLinks = document.querySelectorAll('.nav__link');
    if (!sections.length || !navLinks.length) return;

    const linkMap = new Map();
    navLinks.forEach(link => {
      const hash = link.getAttribute('href');
      if (hash && hash.startsWith('#')) {
        linkMap.set(hash.substring(1), link);
      }
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const link = linkMap.get(entry.target.id);
        if (!link) return;

        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, {
      rootMargin: '-20% 0px -80% 0px',
      threshold: 0
    });

    sections.forEach(section => observer.observe(section));
  };

  // ── Mobile Navigation Toggle ────────────────────────────────────────

  const initMobileNav = () => {
    const toggle = document.querySelector('.nav__toggle');
    const navLinks = document.querySelector('.nav__links');
    if (!toggle || !navLinks) return;

    const openMenu = () => {
      toggle.classList.add('active');
      toggle.setAttribute('aria-expanded', 'true');
      navLinks.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    };

    const isMenuOpen = () => navLinks.classList.contains('active');

    toggle.addEventListener('click', e => {
      e.stopPropagation();
      if (isMenuOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close when a nav link is clicked (smooth scroll UX)
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (isMenuOpen()) closeMenu();
      });
    });

    // Close when clicking outside
    document.addEventListener('click', e => {
      if (isMenuOpen() && !navLinks.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    // Close menu on viewport resize past mobile breakpoint
    window.addEventListener('resize', () => {
      if (isMenuOpen() && window.innerWidth > 768) {
        closeMenu();
      }
    }, { passive: true });
  };

  // ── Scroll Reveal Animation ─────────────────────────────────────────

  const initScrollReveal = () => {
    const revealElements = document.querySelectorAll('[data-reveal]');
    if (!revealElements.length) return;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const staggerDelay = el.hasAttribute('data-reveal-stagger');

        if (staggerDelay) {
          Array.from(el.children).forEach((child, i) => {
            child.style.transitionDelay = `${i * 100}ms`;
          });
        }

        el.classList.add('revealed');
        observer.unobserve(el);
      });
    }, {
      threshold: 0.15
    });

    revealElements.forEach(el => observer.observe(el));
  };

  // ── Language Bar Animation ──────────────────────────────────────────

  const initLanguageBars = () => {
    const fills = document.querySelectorAll('.language-item__fill');
    if (!fills.length) return;

    // Start all bars at zero width
    fills.forEach(fill => {
      fill.style.width = '0';
    });

    // Watch for the parent [data-reveal] to get the 'revealed' class.
    // A MutationObserver on each reveal container fires the bar animation.
    const revealContainers = new Set();
    fills.forEach(fill => {
      const container = fill.closest('[data-reveal]');
      if (container) revealContainers.add(container);
    });

    revealContainers.forEach(container => {
      const mo = new MutationObserver((mutations, obs) => {
        if (!container.classList.contains('revealed')) return;

        container.querySelectorAll('.language-item__fill').forEach(fill => {
          fill.classList.add('language-bar--animated');
          // Remove the inline override so CSS --fill takes effect via the class
          fill.style.width = '';
        });

        obs.disconnect();
      });

      mo.observe(container, { attributes: true, attributeFilter: ['class'] });
    });
  };

  // ── Contact Form Handling ───────────────────────────────────────────

  const initContactForm = () => {
    const form = document.querySelector('.contact-form');
    if (!form) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const getField = name => form.querySelector(`[name="${name}"]`);

    const showStatus = (type, message) => {
      hideAllStatus();

      const statusEl = form.querySelector(`.contact-form__status--${type}`);
      if (statusEl) {
        statusEl.textContent = message;
        statusEl.style.display = '';
      }
    };

    const hideAllStatus = () => {
      form.querySelectorAll('[class*="contact-form__status"]').forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
      });
    };

    const validate = () => {
      const name = getField('name');
      const email = getField('email');
      const message = getField('message');

      if (!name || !name.value.trim()) return false;
      if (!email || !emailRegex.test(email.value.trim())) return false;
      if (!message || !message.value.trim()) return false;

      return true;
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      hideAllStatus();

      if (!validate()) {
        showStatus('error', 'Please fill in all fields with valid information.');
        return;
      }

      const submitBtn = form.querySelector('[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          showStatus('success', "Message sent! I'll get back to you soon.");
          setTimeout(() => {
            form.reset();
            hideAllStatus();
          }, 3000);
        } else {
          throw new Error('Server responded with an error');
        }
      } catch {
        showStatus('error', 'Something went wrong. Please try again or email me directly.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  };

  // ── Smooth Scroll for Nav Links ─────────────────────────────────────

  const initSmoothScroll = () => {
    const NAV_HEIGHT = 70;

    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const targetId = link.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();

        const targetTop = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;

        window.scrollTo({
          top: targetTop,
          behavior: 'smooth'
        });

        // Update URL hash for bookmarking / deep linking
        history.pushState(null, '', targetId);
      });
    });
  };

  // ── Video: Reduced Motion Support ──────────────────────────────────

  const initVideos = () => {
    const videoConfigs = [
      { selector: '.about-video', src: 'assets/about-bg.mp4' },
      { selector: '.hero-video', src: 'assets/hero-bg.mp4' }
    ];

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleMotion = (e) => {
      videoConfigs.forEach(({ selector, src }) => {
        const video = document.querySelector(selector);
        if (!video) return;

        if (e.matches) {
          video.pause();
          video.removeAttribute('src');
          video.load();
        } else {
          if (!video.src || video.src === '') {
            video.src = src;
            video.load();
          }
          video.play().catch(() => {});
        }
      });
    };

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotion);
    } else if (motionQuery.addListener) {
      motionQuery.addListener(handleMotion);
    }

    handleMotion(motionQuery);
  };

  // ── Dark Mode Toggle ────────────────────────────────────────────────

  const initDarkMode = () => {
    const btn = document.querySelector('.nav__theme');
    if (!btn) return;

    const STORAGE_KEY = 'fds-theme';

    const applyTheme = (theme) => {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(STORAGE_KEY, theme);
    };

    // Restore saved preference, or respect OS preference
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      applyTheme(saved);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      applyTheme('dark');
    }

    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  };

  // ── Initialization ──────────────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', () => {
    initDarkMode();
    initNavScroll();
    initActiveSection();
    initMobileNav();
    initScrollReveal();
    initLanguageBars();
    initContactForm();
    initSmoothScroll();
    initVideos();
  });
})();

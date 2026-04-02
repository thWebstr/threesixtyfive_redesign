/* ============================================================
   THREESIXTYFIVE — main.js
   Handles: cursor, nav scroll, hero parallax, scroll reveal,
            mobile menu, ticker duplication, counter animation
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Custom Cursor ──────────────────────────────────────── */
  const cursor = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursorRing');

  if (cursor && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top = mouseY + 'px';
    });

    // Ring follows with slight lag
    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    };
    animateRing();

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursor.style.opacity = '1';
      cursorRing.style.opacity = '1';
    });
  }

  /* ── Nav Scroll ─────────────────────────────────────────── */
  const nav = document.getElementById('nav');

  const handleNavScroll = () => {
    if (window.scrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  /* ── Hero Parallax ──────────────────────────────────────── */
  const heroBg = document.getElementById('heroBg');

  // Trigger hero scale-in on load
  window.addEventListener('load', () => {
    if (heroBg) heroBg.classList.add('loaded');
  });

  // Parallax on scroll
  window.addEventListener('scroll', () => {
    if (!heroBg) return;
    const scrollY = window.scrollY;
    const heroHeight = document.querySelector('.hero')?.offsetHeight || window.innerHeight;
    if (scrollY < heroHeight) {
      const rate = scrollY * 0.35;
      heroBg.style.transform = `scale(1) translateY(${rate}px)`;
    }
  }, { passive: true });

  /* ── Mobile Menu ────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  let menuOpen = false;

  const toggleMenu = () => {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('open', menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    // Update ARIA and focus for accessibility (keep hamburger visual as three bars)
    hamburger.setAttribute('aria-expanded', menuOpen ? 'true' : 'false');
    hamburger.classList.toggle('open', menuOpen);
    if (menuOpen) {
      mobileLinks[0]?.focus();
    } else {
      hamburger.focus();
    }
  };

  hamburger?.addEventListener('click', toggleMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (menuOpen) toggleMenu();
    });
  });

  /* ── Scroll Reveal ──────────────────────────────────────── */
  const revealElements = document.querySelectorAll('.reveal, .stagger');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Only unobserve non-stagger elements for performance
        if (!entry.target.classList.contains('stagger')) {
          revealObserver.unobserve(entry.target);
        }
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  /* ── Counter Animation ──────────────────────────────────── */
  const counters = document.querySelectorAll('.stat__num');

  const animateCounter = (el) => {
    const rawText = el.textContent.trim();
    const hasPlus = rawText.includes('+');
    const hasK = rawText.toUpperCase().includes('K');
    const numeric = parseFloat(rawText.replace(/[^0-9.]/g, ''));

    if (isNaN(numeric)) return;

    const duration = 1600;
    const start = performance.now();

    const easeOut = t => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.floor(easeOut(progress) * numeric);

      el.textContent = value + (hasK ? 'K' : '') + (hasPlus ? '+' : '');

      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = rawText; // restore exact original
    };

    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  /* ── Smooth Scroll for anchor links ─────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = nav ? nav.offsetHeight : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ── Ticker: ensure seamless loop ────────────────────────── */
  const tickerInner = document.getElementById('tickerInner');
  if (tickerInner) {
    // Clone for seamless loop
    const clone = tickerInner.cloneNode(true);
    tickerInner.parentElement.appendChild(clone);
  }

  /* ── Service Card — subtle mouse tilt ────────────────────── */
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) scale(1.015)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ── Brand pills — staggered hover chain ─────────────────── */
  const pills = document.querySelectorAll('.brand-pill');
  pills.forEach((pill, i) => {
    pill.style.transitionDelay = `${i * 0.025}s`;
  });

  /* ── Testimonial cards — active highlight ────────────────── */
  document.querySelectorAll('.testimonial-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      document.querySelectorAll('.testimonial-card').forEach(c => {
        c.style.opacity = '0.5';
      });
      card.style.opacity = '1';
    });
    card.addEventListener('mouseleave', () => {
      document.querySelectorAll('.testimonial-card').forEach(c => {
        c.style.opacity = '';
      });
    });
  });

  /* ── Page load fade-in ───────────────────────────────────── */
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });

});
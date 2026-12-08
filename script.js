/* PixelNest — Vanilla JavaScript (No frameworks or build step required) */

(function () {
  'use strict';

  const PIXELNEST_CONFIG = {
    stepShiftUrl: 'https://www.stepshift.site',
    contacts: {
      mani: {
        name: 'Mani',
        whatsappNumber: '919385634008',
        email: 'mkbalaji150@gmail.com',
      },
      harish: {
        name: 'Harish',
        whatsappNumber: '916369319087',
        email: 'harishmugunthann@gmail.com',
      },
    },
  };

  function sanitizePhone(raw) {
    return String(raw || '').replace(/\D/g, '');
  }

  function buildWhatsAppUrl(phone, message) {
    const digits = sanitizePhone(phone);
    const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
    const trimmed = String(message || '').trim();
    return trimmed ? `${base}?text=${encodeURIComponent(trimmed)}` : base;
  }

  function buildMailtoUrl(email, subject, body) {
    const cleanEmail = String(email || '').trim();
    const params = [];
    if (subject) {
      params.push(`subject=${encodeURIComponent(subject)}`);
    }
    if (body) {
      params.push(`body=${encodeURIComponent(body)}`);
    }
    return `mailto:${cleanEmail}${params.length ? '?' + params.join('&') : ''}`;
  }

  function validateInquiry(input) {
    const name = String(input && input.name ? input.name : '').trim();
    const details = String(input && input.details ? input.details : '').trim();

    if (name.length < 2) {
      return {
        valid: false,
        field: 'name',
        error: 'Please enter your name (at least 2 characters).',
      };
    }

    if (details.length < 10) {
      return {
        valid: false,
        field: 'details',
        error: 'Please share a brief description of your project (at least 10 characters).',
      };
    }

    return { valid: true, field: null, error: null };
  }

  function formatInquiryMessage(input) {
    const name = String(input.name || '').trim();
    const contact = String(input.contact || '').trim();
    const packageName = String(input.packageName || 'Standard (₹9,999)').trim();
    const details = String(input.details || '').trim();

    const lines = ['Hi PixelNest,', `Name: ${name}`];
    if (contact) {
      lines.push(`Contact: ${contact}`);
    }
    lines.push(`Package / Service: ${packageName}`);
    lines.push(`Project details: ${details}`);
    return lines.join('\n');
  }

  function findActiveSection(scrollY, offset, sectionRects) {
    if (!Array.isArray(sectionRects) || sectionRects.length === 0) {
      return null;
    }
    const marker = scrollY + offset;
    let activeId = null;
    for (let i = 0; i < sectionRects.length; i += 1) {
      if (sectionRects[i].top <= marker) {
        activeId = sectionRects[i].id;
      }
    }
    return activeId;
  }

  function calculateScrollProgress(scrollY, docHeight, viewportHeight) {
    const scrollable = Math.max(0, docHeight - viewportHeight);
    if (scrollable <= 0) {
      return 0;
    }
    const ratio = scrollY / scrollable;
    return Math.min(1, Math.max(0, ratio));
  }

  function initPixelNest() {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.classList.add('js-ready');

    // Sync links from config
    const stepShiftLink = document.getElementById('stepshift-link');
    if (stepShiftLink) {
      stepShiftLink.setAttribute('href', PIXELNEST_CONFIG.stepShiftUrl);
    }

    const defaultGreeting = 'Hi! I would like to discuss a website project with PixelNest.';
    const maniWa = document.getElementById('mani-whatsapp');
    const maniEmail = document.getElementById('mani-email');
    const harishWa = document.getElementById('harish-whatsapp');
    const harishEmail = document.getElementById('harish-email');

    if (maniWa) {
      maniWa.setAttribute(
        'href',
        buildWhatsAppUrl(PIXELNEST_CONFIG.contacts.mani.whatsappNumber, defaultGreeting)
      );
    }
    if (maniEmail) {
      maniEmail.setAttribute(
        'href',
        buildMailtoUrl(
          PIXELNEST_CONFIG.contacts.mani.email,
          'Website Inquiry — PixelNest',
          defaultGreeting
        )
      );
    }
    if (harishWa) {
      harishWa.setAttribute(
        'href',
        buildWhatsAppUrl(PIXELNEST_CONFIG.contacts.harish.whatsappNumber, defaultGreeting)
      );
    }
    if (harishEmail) {
      harishEmail.setAttribute(
        'href',
        buildMailtoUrl(
          PIXELNEST_CONFIG.contacts.harish.email,
          'Website Inquiry — PixelNest',
          defaultGreeting
        )
      );
    }

    // Sticky header border, reading progress bar, & active nav highlight
    const header = document.getElementById('site-header');
    const progressBar = document.getElementById('scroll-progress-bar');
    const navLinks = Array.from(document.querySelectorAll('.desktop-nav .nav-link'));
    const trackedSections = navLinks
      .map(function (link) {
        const href = link.getAttribute('href') || '';
        if (!href.startsWith('#')) return null;
        const el = document.getElementById(href.slice(1));
        return el ? { id: el.id, el: el } : null;
      })
      .filter(Boolean);

    function updateHeaderAndScrollSpy() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 12);
      }

      if (progressBar) {
        const progress = calculateScrollProgress(
          scrollY,
          document.documentElement.scrollHeight,
          window.innerHeight
        );
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (trackedSections.length > 0) {
        const rects = trackedSections.map(function (item) {
          return { id: item.id, top: item.el.offsetTop };
        });
        const activeId = findActiveSection(scrollY, 140, rects);
        navLinks.forEach(function (link) {
          const isMatch = link.getAttribute('href') === `#${activeId}`;
          link.classList.toggle('is-active', isMatch);
        });
      }
    }

    updateHeaderAndScrollSpy();
    window.addEventListener('scroll', updateHeaderAndScrollSpy, { passive: true });
    window.addEventListener('resize', updateHeaderAndScrollSpy, { passive: true });

    // Mobile Navigation Menu
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');

    function setMobileMenuOpen(open) {
      if (!menuToggle || !mobileNav) return;
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute(
        'aria-label',
        open ? 'Close navigation menu' : 'Open navigation menu'
      );
      mobileNav.hidden = !open;
    }

    if (menuToggle && mobileNav) {
      menuToggle.addEventListener('click', function () {
        const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        setMobileMenuOpen(!isOpen);
      });

      mobileNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          setMobileMenuOpen(false);
        });
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
          setMobileMenuOpen(false);
          menuToggle.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 820 && menuToggle.getAttribute('aria-expanded') === 'true') {
          setMobileMenuOpen(false);
        }
      });
    }

    // Subtle Staggered Scroll Animations (compositor-only, respects prefers-reduced-motion)
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      const observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -28px 0px' }
      );

      revealEls.forEach(function (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });
    }

    // Package selection buttons sync with WhatsApp inquiry form
    const packageSelect = document.getElementById('package-choice');
    const nameInput = document.getElementById('client-name');
    const contactInput = document.getElementById('client-phone');
    const contactSection = document.getElementById('contact');

    document.querySelectorAll('.package-select-btn').forEach(function (button) {
      button.addEventListener('click', function () {
        const chosen = button.getAttribute('data-package');
        if (packageSelect && chosen) {
          packageSelect.value = chosen;
        }
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
        if (nameInput) {
          nameInput.focus({ preventScroll: true });
        }
      });
    });

    // Contact Form -> Validates and redirects directly to WhatsApp (Mani or Harish)
    const inquiryForm = document.getElementById('inquiry-form');
    const detailsInput = document.getElementById('project-details');
    const recipientSelect = document.getElementById('recipient-choice');
    const formError = document.getElementById('form-error');
    const formResult = document.getElementById('form-result');
    const formResultLabel = document.getElementById('form-result-label');
    const formResultPreview = document.getElementById('form-result-preview');
    const draftWhatsappLink = document.getElementById('draft-whatsapp-link');
    const draftEmailLink = document.getElementById('draft-email-link');

    if (inquiryForm && nameInput && detailsInput && packageSelect && recipientSelect) {
      inquiryForm.addEventListener('submit', function (event) {
        event.preventDefault();

        const validation = validateInquiry({
          name: nameInput.value,
          details: detailsInput.value,
        });

        if (!validation.valid) {
          if (formError) {
            formError.textContent = validation.error;
            formError.hidden = false;
          }
          if (formResult) {
            formResult.hidden = true;
          }
          if (validation.field === 'name') {
            nameInput.focus();
          } else if (validation.field === 'details') {
            detailsInput.focus();
          }
          return;
        }

        if (formError) {
          formError.textContent = '';
          formError.hidden = true;
        }

        const recipientKey = recipientSelect.value === 'harish' ? 'harish' : 'mani';
        const recipient = PIXELNEST_CONFIG.contacts[recipientKey];
        const message = formatInquiryMessage({
          name: nameInput.value,
          contact: contactInput ? contactInput.value : '',
          packageName: packageSelect.value,
          details: detailsInput.value,
        });
        const subject = `PixelNest ${packageSelect.value} Inquiry — ${nameInput.value.trim()}`;
        const whatsappUrl = buildWhatsAppUrl(recipient.whatsappNumber, message);
        const mailtoUrl = buildMailtoUrl(recipient.email, subject, message);

        if (formResultLabel) {
          formResultLabel.textContent = `Redirecting to ${recipient.name} on WhatsApp`;
        }
        if (formResultPreview) {
          formResultPreview.textContent = message;
        }
        if (draftWhatsappLink) {
          draftWhatsappLink.setAttribute('href', whatsappUrl);
          draftWhatsappLink.textContent = `Open WhatsApp (${recipient.name})`;
        }
        if (draftEmailLink) {
          draftEmailLink.setAttribute('href', mailtoUrl);
          draftEmailLink.textContent = `Send via Email (${recipient.name})`;
        }
        if (formResult) {
          formResult.hidden = false;
        }

        // Trigger direct redirect to WhatsApp in a new tab via native link click
        if (draftWhatsappLink) {
          draftWhatsappLink.click();
        }
      });
    }

    // Dynamic footer year
    const footerYear = document.getElementById('footer-year');
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initPixelNest);
    } else {
      initPixelNest();
    }
  }

  // Export pure helpers for unit tests without affecting browser execution
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      PIXELNEST_CONFIG,
      sanitizePhone,
      buildWhatsAppUrl,
      buildMailtoUrl,
      validateInquiry,
      formatInquiryMessage,
      findActiveSection,
      calculateScrollProgress,
    };
  }
})();

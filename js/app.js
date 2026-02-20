/**
 * Portfolio Site — Interactive Features
 * Smooth scroll, animations, mobile menu, form validation, typing effect
 */

document.addEventListener('DOMContentLoaded', () => {

  // =========================================
  // Cached DOM Elements
  // =========================================
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');
  const typingTarget = document.getElementById('typing-text');
  const contactForm = document.querySelector('.contact-form');
  const heroSection = document.querySelector('.hero-section');

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================
  // 1. Smooth Scroll for Nav Links
  // =========================================
  navAnchors.forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = anchor.getAttribute('href').substring(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = targetEl.offsetTop - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });

      // Close mobile menu if open
      closeMobileMenu();
    });
  });

  // Hero CTA buttons also get smooth scroll
  document.querySelectorAll('.hero-ctas a[href^="#"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('href').substring(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = targetEl.offsetTop - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  });

  // =========================================
  // 2. Header Scroll Effect
  // =========================================
  const handleHeaderScroll = () => {
    if (!header) return;
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleHeaderScroll);

  // =========================================
  // 3. Active Nav Link Highlighting
  // =========================================
  const highlightActiveNav = () => {
    const headerHeight = header ? header.offsetHeight : 0;
    const scrollPos = window.scrollY + headerHeight + 60;

    let currentSection = '';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    navAnchors.forEach((anchor) => {
      anchor.classList.remove('active');
      if (anchor.getAttribute('href') === `#${currentSection}`) {
        anchor.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', highlightActiveNav);

  // =========================================
  // 4. Mobile Hamburger Menu
  // =========================================
  const closeMobileMenu = () => {
    if (!header || !navLinks || !navToggle) return;
    header.classList.remove('nav-active');
    navLinks.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
  };

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('nav-active');
      navLinks.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!header || !navLinks || !navToggle) return;
    const isMenuOpen = header.classList.contains('nav-active');
    if (!isMenuOpen) return;

    const isInsideNav = navToggle.contains(e.target) || navLinks.contains(e.target);
    if (!isInsideNav) {
      closeMobileMenu();
    }
  });

  // Close menu on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
    }
  });

  // =========================================
  // 5. Scroll-Triggered Fade-In Animations
  // =========================================
  const fadeElements = document.querySelectorAll('.fade-in');

  if (prefersReducedMotion) {
    // Immediately show all elements without animation
    fadeElements.forEach((el) => el.classList.add('visible'));
  } else {
    const fadeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    fadeElements.forEach((el) => fadeObserver.observe(el));
  }

  // =========================================
  // 6. Typing Effect for Hero Tagline
  // =========================================
  if (typingTarget) {
    const phrases = [
      'Crafting intuitive experiences',
      'Turning complexity into clarity',
      'Designing for humans'
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    const typeChar = () => {
      const currentPhrase = phrases[phraseIndex];

      if (!isDeleting) {
        // Typing forward
        typingTarget.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;

        if (charIndex === currentPhrase.length) {
          // Pause at end of phrase, then start deleting
          isDeleting = true;
          setTimeout(typeChar, 2000);
          return;
        }
        setTimeout(typeChar, 70);
      } else {
        // Deleting backward
        typingTarget.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;

        if (charIndex === 0) {
          // Move to next phrase
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(typeChar, 400);
          return;
        }
        setTimeout(typeChar, 40);
      }
    };

    // Start typing after a brief initial delay
    setTimeout(typeChar, 500);
  }

  // =========================================
  // 7. Contact Form Validation
  // =========================================
  if (contactForm) {
    const nameInput = contactForm.querySelector('#name');
    const emailInput = contactForm.querySelector('#email');
    const messageInput = contactForm.querySelector('#message');
    const formStatus = contactForm.querySelector('.form-status');

    // Basic email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    /**
     * Show or clear error for a field
     * @param {HTMLElement} input - The input element
     * @param {string} message - Error message (empty string to clear)
     */
    const setFieldError = (input, message) => {
      const formGroup = input.closest('.form-group');
      let errorSpan = formGroup.querySelector('.error-message');

      if (message) {
        input.classList.add('error');
        if (!errorSpan) {
          errorSpan = document.createElement('span');
          errorSpan.className = 'error-message';
          input.insertAdjacentElement('afterend', errorSpan);
        }
        errorSpan.textContent = message;
      } else {
        input.classList.remove('error');
        if (errorSpan) {
          errorSpan.remove();
        }
      }
    };

    /**
     * Validate a single field and return whether it is valid
     */
    const validateField = (input) => {
      const name = input.getAttribute('name');
      const value = input.value.trim();

      if (name === 'name') {
        if (!value) {
          setFieldError(input, 'Name is required');
          return false;
        }
        setFieldError(input, '');
        return true;
      }

      if (name === 'email') {
        if (!value || !emailRegex.test(value)) {
          setFieldError(input, 'Please enter a valid email address');
          return false;
        }
        setFieldError(input, '');
        return true;
      }

      if (name === 'message') {
        if (!value) {
          setFieldError(input, 'Message is required');
          return false;
        }
        setFieldError(input, '');
        return true;
      }

      return true;
    };

    // Real-time validation on input & blur
    [nameInput, emailInput, messageInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => validateField(input));
    });

    // Form submit handler
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const isNameValid = validateField(nameInput);
      const isEmailValid = validateField(emailInput);
      const isMessageValid = validateField(messageInput);

      if (isNameValid && isEmailValid && isMessageValid) {
        // Show success message
        if (formStatus) {
          formStatus.textContent = "Thank you! Your message has been sent. I'll get back to you soon.";
          formStatus.className = 'form-status success';
        }

        // Reset form
        contactForm.reset();

        // Clear success message after 5 seconds
        setTimeout(() => {
          if (formStatus) {
            formStatus.textContent = '';
            formStatus.className = 'form-status';
          }
        }, 5000);
      }
    });
  }

  // =========================================
  // 8. Parallax / Scroll Effect on Hero
  // =========================================
  if (heroSection && !prefersReducedMotion) {
    const heroContent = heroSection.querySelector('.container');

    const handleHeroParallax = () => {
      const scrollY = window.scrollY;
      const heroHeight = heroSection.offsetHeight;

      if (scrollY <= heroHeight) {
        const translateY = scrollY * 0.3;
        const opacity = 1 - (scrollY / heroHeight);
        heroContent.style.transform = `translateY(${translateY}px)`;
        heroContent.style.opacity = Math.max(opacity, 0);
      }
    };

    window.addEventListener('scroll', handleHeroParallax);
  }

  // Run scroll-dependent functions once on load
  handleHeaderScroll();
  highlightActiveNav();

});

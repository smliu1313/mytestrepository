(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {

    // =========================================================================
    // 1. NAVBAR SCROLL EFFECT
    // =========================================================================
    var navbar = document.querySelector('.navbar');

    function handleNavbarScroll() {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', handleNavbarScroll);

    // =========================================================================
    // 2. MOBILE HAMBURGER MENU
    // =========================================================================
    var hamburger = document.querySelector('.hamburger');
    var navLinks = document.querySelector('.nav-links');

    hamburger.addEventListener('click', function() {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    var navLinkAnchors = document.querySelectorAll('.nav-links a');
    navLinkAnchors.forEach(function(link) {
      link.addEventListener('click', function() {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });

    // =========================================================================
    // 3. SMOOTH SCROLL
    // =========================================================================
    var hashLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    hashLinks.forEach(function(link) {
      link.addEventListener('click', function(e) {
        e.preventDefault();
        var targetId = this.getAttribute('href');
        var targetElement = document.querySelector(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    var heroCtaButtons = document.querySelectorAll('.hero-cta .btn');
    heroCtaButtons.forEach(function(btn) {
      var href = btn.getAttribute('href');
      if (href && href.charAt(0) === '#') {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          var target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }
    });

    // =========================================================================
    // 4. SCROLL SPY (Active Nav Highlighting)
    // =========================================================================
    var sections = document.querySelectorAll('.section');
    var navLinksForSpy = document.querySelectorAll('.nav-links a[href^="#"]');

    var scrollSpyObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var sectionId = entry.target.getAttribute('id');
          navLinksForSpy.forEach(function(link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + sectionId) {
              link.classList.add('active');
            }
          });
        }
      });
    }, {
      threshold: 0.3,
      rootMargin: '-80px 0px 0px 0px'
    });

    sections.forEach(function(section) {
      scrollSpyObserver.observe(section);
    });

    // =========================================================================
    // 5. SCROLL REVEAL ANIMATIONS
    // =========================================================================
    var revealElements = document.querySelectorAll('.reveal');

    var revealObserver = new IntersectionObserver(function(entries, observer) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15
    });

    revealElements.forEach(function(el) {
      revealObserver.observe(el);
    });

    // =========================================================================
    // 6. SKILL BAR ANIMATION
    // =========================================================================
    var skillsSection = document.querySelector('#skills');
    var skillsAnimated = false;

    if (skillsSection) {
      var skillBarObserver = new IntersectionObserver(function(entries, observer) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting && !skillsAnimated) {
            skillsAnimated = true;
            var skillFills = document.querySelectorAll('.skill-fill');
            skillFills.forEach(function(fill) {
              var level = fill.getAttribute('data-level');
              fill.style.width = level + '%';
            });
            var skillsGrid = document.querySelector('.skills-grid');
            if (skillsGrid) {
              skillsGrid.classList.add('animated');
            }
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.2
      });

      skillBarObserver.observe(skillsSection);
    }

    // =========================================================================
    // 7. TYPING EFFECT
    // =========================================================================
    var typedTextElement = document.querySelector('#typed-text');

    if (typedTextElement) {
      var strings = [
        'Full Stack Developer',
        'Creative Problem Solver',
        'UI/UX Enthusiast',
        'Open Source Contributor'
      ];
      var stringIndex = 0;
      var charIndex = 0;
      var isDeleting = false;

      function typeEffect() {
        var currentString = strings[stringIndex];

        if (!isDeleting) {
          // Typing
          charIndex++;
          typedTextElement.textContent = currentString.substring(0, charIndex);

          if (charIndex === currentString.length) {
            // Finished typing, pause then start deleting
            setTimeout(function() {
              isDeleting = true;
              typeEffect();
            }, 2000);
            return;
          }
          setTimeout(typeEffect, 100);
        } else {
          // Deleting
          charIndex--;
          typedTextElement.textContent = currentString.substring(0, charIndex);

          if (charIndex === 0) {
            // Finished deleting, move to next string
            isDeleting = false;
            stringIndex = (stringIndex + 1) % strings.length;
            setTimeout(typeEffect, 500);
            return;
          }
          setTimeout(typeEffect, 50);
        }
      }

      typeEffect();
    }

    // =========================================================================
    // 8. CONTACT FORM VALIDATION
    // =========================================================================
    var contactForm = document.querySelector('#contact-form');

    if (contactForm) {
      contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        var fields = [
          { id: 'contact-name', name: 'Name' },
          { id: 'contact-email', name: 'Email' },
          { id: 'contact-subject', name: 'Subject' },
          { id: 'contact-message', name: 'Message' }
        ];

        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        var allValid = true;

        fields.forEach(function(field) {
          var input = document.getElementById(field.id);
          var formGroup = input.closest('.form-group');
          var errorMessage = formGroup.querySelector('.error-message');
          var value = input.value.trim();

          if (!value) {
            formGroup.classList.add('error');
            errorMessage.textContent = field.name + ' is required';
            allValid = false;
          } else if (field.id === 'contact-email' && !emailPattern.test(value)) {
            formGroup.classList.add('error');
            errorMessage.textContent = 'Please enter a valid email address';
            allValid = false;
          } else {
            formGroup.classList.remove('error');
            errorMessage.textContent = '';
          }
        });

        if (allValid) {
          var submitBtn = contactForm.querySelector('button[type="submit"]');
          var formSuccess = contactForm.querySelector('.form-success');
          var originalText = submitBtn.textContent;

          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending...';

          setTimeout(function() {
            formSuccess.classList.add('visible');
            contactForm.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;

            setTimeout(function() {
              formSuccess.classList.remove('visible');
            }, 3000);
          }, 1500);
        }
      });
    }

    // =========================================================================
    // 9. BACK-TO-TOP BUTTON
    // =========================================================================
    var backToTopBtn = document.querySelector('.back-to-top');

    if (backToTopBtn) {
      function handleBackToTopScroll() {
        if (window.scrollY > 500) {
          backToTopBtn.classList.add('visible');
        } else {
          backToTopBtn.classList.remove('visible');
        }
      }

      window.addEventListener('scroll', handleBackToTopScroll);

      backToTopBtn.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // =========================================================================
    // 10. INITIAL STATE
    // =========================================================================
    handleNavbarScroll();
    if (backToTopBtn) {
      handleBackToTopScroll();
    }

  });
})();

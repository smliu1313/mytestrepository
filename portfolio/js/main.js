document.addEventListener('DOMContentLoaded', function () {

  // ===== Element References =====
  const navbar = document.getElementById('nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navLinkItems = document.querySelectorAll('.nav-links a');
  const sections = document.querySelectorAll('section');
  const fadeElements = document.querySelectorAll('.fade-in');
  const skillFills = document.querySelectorAll('.skill-fill');
  const skillsSection = document.getElementById('skills');
  const contactForm = document.getElementById('contact-form');
  const backToTopBtn = document.querySelector('.back-to-top');

  // ===== Navbar Scroll Effect =====
  // Add "scrolled" class to navbar when page is scrolled past 50px
  function handleNavScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // ===== Back-to-Top Button Visibility =====
  // Show/hide the back-to-top button based on scroll position
  function handleBackToTopVisibility() {
    if (backToTopBtn) {
      if (window.scrollY > 300) {
        backToTopBtn.style.opacity = '1';
        backToTopBtn.style.pointerEvents = 'auto';
      } else {
        backToTopBtn.style.opacity = '0';
        backToTopBtn.style.pointerEvents = 'none';
      }
    }
  }

  // Combined scroll handler for navbar and back-to-top
  window.addEventListener('scroll', function () {
    handleNavScroll();
    handleBackToTopVisibility();
  });

  // ===== Mobile Menu Toggle =====
  // Toggle "active" class on nav-links when hamburger button is clicked
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function () {
      navLinks.classList.toggle('active');
    });
  }

  // Close mobile menu when a nav link is clicked
  navLinkItems.forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('active');
    });
  });

  // ===== Smooth Scrolling =====
  // Nav links with href starting with "#" smoothly scroll to the target section
  navLinkItems.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        var target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // Also handle the logo link and hero CTA button
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = this.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        var target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });

  // ===== Active Nav Link Highlighting =====
  // Use IntersectionObserver to highlight the nav link corresponding to the visible section
  var navObserverOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.3
  };

  var navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var sectionId = entry.target.getAttribute('id');
        // Remove "active" from all nav links
        navLinkItems.forEach(function (link) {
          link.classList.remove('active');
        });
        // Add "active" to the matching nav link
        var activeLink = document.querySelector('.nav-links a[href="#' + sectionId + '"]');
        if (activeLink) {
          activeLink.classList.add('active');
        }
      }
    });
  }, navObserverOptions);

  sections.forEach(function (section) {
    navObserver.observe(section);
  });

  // ===== Scroll-Triggered Fade-In =====
  // Use IntersectionObserver to add "visible" class to fade-in elements when they enter the viewport
  var fadeObserverOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  var fadeObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Stop observing once the element has become visible
        observer.unobserve(entry.target);
      }
    });
  }, fadeObserverOptions);

  fadeElements.forEach(function (el) {
    fadeObserver.observe(el);
  });

  // ===== Skill Bar Animation =====
  // Initialize all skill fill bars to width 0 (overrides CSS attribute selectors)
  skillFills.forEach(function (fill) {
    fill.style.width = '0%';
  });

  // When the skills section enters the viewport, animate skill bars to their data-level values
  if (skillsSection) {
    var skillsAnimated = false;

    var skillsObserverOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.2
    };

    var skillsObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !skillsAnimated) {
          skillsAnimated = true;
          // Animate each skill bar fill to its target width
          skillFills.forEach(function (fill) {
            var level = fill.getAttribute('data-level');
            if (level) {
              fill.style.width = level + '%';
            }
          });
          // Stop observing after animation triggers
          observer.unobserve(entry.target);
        }
      });
    }, skillsObserverOptions);

    skillsObserver.observe(skillsSection);
  }

  // ===== Contact Form Handling =====
  // Validate and handle form submission with a success message
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = document.getElementById('name').value.trim();
      var email = document.getElementById('email').value.trim();
      var message = document.getElementById('message').value.trim();

      // Validate that all fields are filled
      if (!name || !email || !message) {
        return;
      }

      // Create a success message element
      var successDiv = document.createElement('div');
      successDiv.style.textAlign = 'center';
      successDiv.style.padding = '40px 20px';
      successDiv.innerHTML =
        '<h3 style="color: var(--highlight); margin-bottom: 15px;">Thank you, ' +
        name.replace(/</g, '&lt;').replace(/>/g, '&gt;') +
        '!</h3>' +
        '<p style="color: var(--text); margin-bottom: 10px;">Your message has been sent successfully.</p>' +
        '<p style="color: var(--text); opacity: 0.8;">I\'ll get back to you as soon as possible.</p>';

      // Insert success message before the form and hide the form
      contactForm.parentNode.insertBefore(successDiv, contactForm);
      contactForm.style.display = 'none';

      // Reset the form fields
      contactForm.reset();
    });
  }

  // ===== Back-to-Top Button Click =====
  // Smoothly scroll to the top of the page when the button is clicked
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Set initial state (hidden)
    backToTopBtn.style.transition = 'opacity 0.3s ease';
    backToTopBtn.style.opacity = '0';
    backToTopBtn.style.pointerEvents = 'none';
  }

  // Run scroll handlers once on load in case page is already scrolled
  handleNavScroll();
  handleBackToTopVisibility();

});

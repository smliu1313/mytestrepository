document.addEventListener('DOMContentLoaded', function () {
    // ============================================
    // Theme Toggle
    // ============================================
    var themeToggle = document.getElementById('theme-toggle');
    var themeIcon = document.getElementById('theme-icon');
    var htmlEl = document.documentElement;

    function setTheme(theme) {
        htmlEl.setAttribute('data-theme', theme);
        themeIcon.textContent = theme === 'dark' ? '\u2600' : '\u263E';
        localStorage.setItem('theme', theme);
    }

    // Restore saved theme
    var savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);

    themeToggle.addEventListener('click', function () {
        var current = htmlEl.getAttribute('data-theme');
        setTheme(current === 'dark' ? 'light' : 'dark');
    });

    // ============================================
    // Mobile Menu Toggle
    // ============================================
    var navToggle = document.getElementById('nav-toggle');
    var navMenu = document.getElementById('nav-menu');
    var navLinks = document.querySelectorAll('.nav__link');

    navToggle.addEventListener('click', function () {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
            navToggle.classList.remove('active');
            navMenu.classList.remove('open');
        });
    });

    // ============================================
    // Smooth Scroll for Nav Links
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ============================================
    // Navbar Background on Scroll
    // ============================================
    var header = document.getElementById('header');
    var hero = document.querySelector('.hero');

    function updateNavbar() {
        if (window.scrollY > hero.offsetHeight - 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', updateNavbar, { passive: true });
    updateNavbar();

    // ============================================
    // Scroll Animations (IntersectionObserver)
    // ============================================
    var fadeElements = document.querySelectorAll('.fade-in');

    if ('IntersectionObserver' in window) {
        var fadeObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        fadeElements.forEach(function (el) {
            fadeObserver.observe(el);
        });
    } else {
        // Fallback: show all elements
        fadeElements.forEach(function (el) {
            el.classList.add('visible');
        });
    }

    // ============================================
    // Active Nav Link Highlighting
    // ============================================
    var sections = document.querySelectorAll('.section');

    if ('IntersectionObserver' in window) {
        var sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var id = entry.target.getAttribute('id');
                    navLinks.forEach(function (link) {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === '#' + id) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '-70px 0px -30% 0px'
        });

        sections.forEach(function (section) {
            sectionObserver.observe(section);
        });
    }

    // ============================================
    // Typing Effect for Hero Tagline
    // ============================================
    var taglineEl = document.getElementById('tagline');
    var phrases = [
        'Building modern web experiences.',
        'Crafting clean and efficient code.',
        'Turning ideas into digital reality.'
    ];
    var phraseIndex = 0;
    var charIndex = 0;
    var isDeleting = false;
    var typingSpeed = 80;

    function typeEffect() {
        var currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            taglineEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            taglineEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        var delay = typingSpeed;

        if (!isDeleting && charIndex === currentPhrase.length) {
            delay = 2000; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            delay = 500; // Pause before next phrase
        } else if (isDeleting) {
            delay = 40;
        }

        setTimeout(typeEffect, delay);
    }

    typeEffect();

    // ============================================
    // Contact Form Handling
    // ============================================
    var contactForm = document.getElementById('contact-form');
    var toast = document.getElementById('toast');
    var toastMessage = document.getElementById('toast-message');

    function showToast(message, isError) {
        toastMessage.textContent = message;
        toast.style.background = isError ? '#e53e3e' : '#38a169';
        toast.classList.add('show');
        setTimeout(function () {
            toast.classList.remove('show');
        }, 4000);
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        var nameInput = document.getElementById('name');
        var emailInput = document.getElementById('email');
        var messageInput = document.getElementById('message');
        var isValid = true;

        // Clear previous errors
        document.querySelectorAll('.form__input').forEach(function (input) {
            input.classList.remove('error');
        });

        if (!nameInput.value.trim()) {
            nameInput.classList.add('error');
            isValid = false;
        }

        if (!emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
            emailInput.classList.add('error');
            isValid = false;
        }

        if (!messageInput.value.trim()) {
            messageInput.classList.add('error');
            isValid = false;
        }

        if (!isValid) {
            showToast('Please fill in all required fields correctly.', true);
            return;
        }

        // Simulate form submission
        showToast('Message sent successfully! I\'ll get back to you soon.', false);
        contactForm.reset();
    });
});

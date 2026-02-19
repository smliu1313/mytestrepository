#!/usr/bin/env node
/**
 * Build script for the Photographer Portfolio.
 * Reads TypeScript/TSX source files and CSS, then generates a
 * complete static dist/index.html.
 *
 * Uses only Node.js built-in modules (fs, path).
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

// ── Helpers ─────────────────────────────────────────────────────────

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// ── Read source data ────────────────────────────────────────────────

function extractPhotos() {
  const photosFile = readFile(path.join(SRC, 'data', 'photos.ts'));
  // Extract photo objects from the TypeScript array
  const photos = [];
  const photoRegex = /\{\s*id:\s*(\d+),\s*title:\s*'([^']+)',\s*category:\s*'([^']+)',\s*description:\s*'([^']+)',\s*width:\s*(\d+),\s*height:\s*(\d+),\s*gradient:\s*'([^']+)',?\s*\}/g;
  let match;
  while ((match = photoRegex.exec(photosFile)) !== null) {
    photos.push({
      id: parseInt(match[1]),
      title: match[2],
      category: match[3],
      description: match[4],
      width: parseInt(match[5]),
      height: parseInt(match[6]),
      gradient: match[7],
    });
  }
  return photos;
}

function readCSS() {
  return readFile(path.join(SRC, 'styles', 'main.css'));
}

// ── Generate HTML ───────────────────────────────────────────────────

function generateHTML(photos, css) {
  const year = new Date().getFullYear();

  const photoCards = photos.map((photo, index) => `
            <div class="gallery-item" data-category="${photo.category}" data-index="${index}" onclick="openLightbox(${index})">
              <div class="gallery-image" style="background: ${photo.gradient}; aspect-ratio: ${photo.width}/${photo.height};"></div>
              <div class="gallery-overlay">
                <h3 class="gallery-item-title">${photo.title}</h3>
                <span class="gallery-item-category">${photo.category}</span>
              </div>
            </div>`).join('\n');

  const categories = ['all', 'landscape', 'portrait', 'street', 'nature'];
  const filterButtons = categories.map(cat => {
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    const activeClass = cat === 'all' ? ' active' : '';
    return `<button class="filter-btn${activeClass}" data-category="${cat}" onclick="filterGallery('${cat}')">${label}</button>`;
  }).join('\n            ');

  const skills = [
    { name: 'Landscape Photography', level: 95 },
    { name: 'Portrait Photography', level: 90 },
    { name: 'Street Photography', level: 85 },
    { name: 'Photo Editing', level: 92 },
    { name: 'Lighting & Composition', level: 88 },
  ];

  const skillBars = skills.map(s => `
              <div class="skill-bar">
                <div class="skill-info">
                  <span class="skill-name">${s.name}</span>
                  <span class="skill-level">${s.level}%</span>
                </div>
                <div class="skill-track">
                  <div class="skill-fill" style="width: ${s.level}%"></div>
                </div>
              </div>`).join('\n');

  const equipment = [
    'Sony A7R V', 'Canon EOS R5', 'Sony 24-70mm f/2.8 GM II',
    'Canon RF 85mm f/1.2L', 'Sony 70-200mm f/2.8 GM II',
    'Profoto B10 Plus', 'DJI Mavic 3 Pro', 'Gitzo Systematic Tripod',
  ];

  const equipmentList = equipment.map(e => `<li>${e}</li>`).join('\n                ');

  // JavaScript for interactivity
  const js = generateJS(photos);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Alexandra Rivers Photography - Professional photographer specializing in landscape, portrait, street, and nature photography.">
  <title>Alexandra Rivers Photography</title>
  <style>
${css}
  </style>
</head>
<body>
  <div class="app" id="app">

    <!-- Hero / Header -->
    <header id="home" class="hero">
      <nav class="nav" id="main-nav">
        <div class="nav-container">
          <a href="#home" class="nav-logo">Alexandra Rivers Photography</a>
          <button class="hamburger" id="hamburger" aria-label="Toggle navigation" onclick="toggleMenu()">
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
          </button>
          <ul class="nav-links" id="nav-links">
            <li><a href="#home" class="nav-link active">Home</a></li>
            <li><a href="#portfolio" class="nav-link">Portfolio</a></li>
            <li><a href="#about" class="nav-link">About</a></li>
            <li><a href="#contact" class="nav-link">Contact</a></li>
          </ul>
        </div>
      </nav>
      <div class="hero-content">
        <h1 class="hero-title">Alexandra Rivers Photography</h1>
        <p class="hero-tagline">Capturing moments that tell your story</p>
        <a href="#portfolio" class="hero-cta">View My Work</a>
      </div>
      <div class="hero-overlay"></div>
    </header>

    <!-- Portfolio / Gallery -->
    <section id="portfolio" class="gallery-section">
      <div class="container">
        <h2 class="section-title">Portfolio</h2>
        <p class="section-subtitle">A curated collection of my finest work</p>
        <div class="filter-bar">
            ${filterButtons}
        </div>
        <div class="gallery-grid" id="gallery-grid">
${photoCards}
        </div>
      </div>

      <!-- Lightbox -->
      <div id="lightbox" class="lightbox">
        <button class="lightbox-close" onclick="closeLightbox()">&times;</button>
        <button class="lightbox-prev" onclick="prevPhoto()">&lsaquo;</button>
        <button class="lightbox-next" onclick="nextPhoto()">&rsaquo;</button>
        <div class="lightbox-content">
          <div id="lightbox-image" class="lightbox-image"></div>
          <div class="lightbox-info">
            <h3 id="lightbox-title" class="lightbox-title"></h3>
            <p id="lightbox-description" class="lightbox-description"></p>
          </div>
        </div>
      </div>
    </section>

    <!-- About -->
    <section id="about" class="about-section">
      <div class="container">
        <h2 class="section-title">About Me</h2>
        <div class="about-grid">
          <div class="about-image">
            <div class="about-image-placeholder"></div>
          </div>
          <div class="about-content">
            <h3 class="about-name">Alexandra Rivers</h3>
            <p class="about-bio">
              With over 15 years behind the lens, I have dedicated my life to capturing the extraordinary
              in the ordinary. My journey began in the misty valleys of the Pacific Northwest, where I
              first discovered the transformative power of light and shadow. Today, my work spans landscapes,
              portraits, street scenes, and the natural world &mdash; each frame a testament to the beauty
              that surrounds us.
            </p>
            <p class="about-bio">
              I believe every photograph should tell a story, evoke an emotion, and invite the viewer
              to see the world through a different lens. Whether I'm scaling mountain peaks at dawn
              or finding poetry in city streets at dusk, my mission remains the same: to create
              images that resonate deeply and endure.
            </p>
            <div class="about-skills">
              <h4>Specialties</h4>
${skillBars}
            </div>
            <div class="about-equipment">
              <h4>Equipment</h4>
              <ul class="equipment-list">
                ${equipmentList}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact -->
    <section id="contact" class="contact-section">
      <div class="container">
        <h2 class="section-title">Get In Touch</h2>
        <p class="section-subtitle">Have a project in mind? Let's create something beautiful together.</p>
        <div class="contact-grid">
          <form class="contact-form" id="contact-form" onsubmit="return handleSubmit(event)">
            <div class="form-group">
              <label for="name" class="form-label">Name</label>
              <input type="text" id="name" name="name" class="form-input" placeholder="Your full name" required>
              <span class="form-error" id="name-error"></span>
            </div>
            <div class="form-group">
              <label for="email" class="form-label">Email</label>
              <input type="email" id="email" name="email" class="form-input" placeholder="your@email.com" required>
              <span class="form-error" id="email-error"></span>
            </div>
            <div class="form-group">
              <label for="message" class="form-label">Message</label>
              <textarea id="message" name="message" class="form-input form-textarea" placeholder="Tell me about your project..." rows="6" required></textarea>
              <span class="form-error" id="message-error"></span>
            </div>
            <button type="submit" class="form-submit">Send Message</button>
            <div id="form-success" class="form-success">Thank you! Your message has been sent.</div>
          </form>
          <div class="contact-info">
            <div class="contact-detail">
              <h4>Based In</h4>
              <p>Portland, Oregon</p>
            </div>
            <div class="contact-detail">
              <h4>Email</h4>
              <p>hello@alexandrarivers.com</p>
            </div>
            <div class="contact-detail">
              <h4>Availability</h4>
              <p>Available for bookings worldwide</p>
            </div>
            <div class="social-links">
              <h4>Follow My Work</h4>
              <div class="social-icons">
                <a href="https://instagram.com" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="Instagram">&#128247; Instagram</a>
                <a href="https://flickr.com" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="Flickr">&#127757; Flickr</a>
                <a href="https://500px.com" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="500px">&#127919; 500px</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <h3>Alexandra Rivers</h3>
            <p>Capturing the world, one frame at a time.</p>
          </div>
          <div class="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#home">Home</a></li>
              <li><a href="#portfolio">Portfolio</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div class="footer-social">
            <h4>Connect</h4>
            <div class="social-icons">
              <a href="#" aria-label="Instagram">Instagram</a>
              <a href="#" aria-label="Flickr">Flickr</a>
              <a href="#" aria-label="500px">500px</a>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; ${year} Alexandra Rivers Photography. All rights reserved.</p>
          <a href="#home" class="back-to-top" aria-label="Back to top">&uarr; Back to Top</a>
        </div>
      </div>
    </footer>

  </div>

  <script>
${js}
  </script>
</body>
</html>`;
}

function generateJS(photos) {
  return `
    // ── Photo Data ──────────────────────────────────────────────
    var photos = ${JSON.stringify(photos, null, 2)};

    // ── Navigation ──────────────────────────────────────────────
    var currentLightboxIndex = -1;

    function toggleMenu() {
      var hamburger = document.getElementById('hamburger');
      var navLinks = document.getElementById('nav-links');
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
    }

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(function(link) {
      link.addEventListener('click', function() {
        document.getElementById('hamburger').classList.remove('active');
        document.getElementById('nav-links').classList.remove('open');
      });
    });

    // Sticky nav on scroll
    window.addEventListener('scroll', function() {
      var nav = document.getElementById('main-nav');
      if (window.scrollY > 50) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }

      // Update active nav link based on scroll position
      var sections = ['home', 'portfolio', 'about', 'contact'];
      var scrollPos = window.scrollY + 200;
      sections.forEach(function(id) {
        var section = document.getElementById(id);
        if (section) {
          var top = section.offsetTop;
          var height = section.offsetHeight;
          var links = document.querySelectorAll('.nav-link');
          if (scrollPos >= top && scrollPos < top + height) {
            links.forEach(function(link) {
              link.classList.remove('active');
              if (link.getAttribute('href') === '#' + id) {
                link.classList.add('active');
              }
            });
          }
        }
      });
    });

    // ── Gallery Filtering ───────────────────────────────────────
    function filterGallery(category) {
      // Update active button
      document.querySelectorAll('.filter-btn').forEach(function(btn) {
        btn.classList.remove('active');
        if (btn.getAttribute('data-category') === category) {
          btn.classList.add('active');
        }
      });

      // Filter items
      document.querySelectorAll('.gallery-item').forEach(function(item) {
        if (category === 'all' || item.getAttribute('data-category') === category) {
          item.classList.remove('hidden');
          item.style.display = '';
        } else {
          item.classList.add('hidden');
          item.style.display = 'none';
        }
      });
    }

    // ── Lightbox ────────────────────────────────────────────────
    function openLightbox(index) {
      currentLightboxIndex = index;
      var photo = photos[index];
      var lightbox = document.getElementById('lightbox');
      var lbImage = document.getElementById('lightbox-image');
      var lbTitle = document.getElementById('lightbox-title');
      var lbDesc = document.getElementById('lightbox-description');

      lbImage.style.background = photo.gradient;
      lbImage.style.aspectRatio = photo.width + '/' + photo.height;
      lbTitle.textContent = photo.title;
      lbDesc.textContent = photo.description;

      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      document.getElementById('lightbox').classList.remove('active');
      document.body.style.overflow = '';
      currentLightboxIndex = -1;
    }

    function nextPhoto() {
      if (currentLightboxIndex < photos.length - 1) {
        openLightbox(currentLightboxIndex + 1);
      } else {
        openLightbox(0);
      }
    }

    function prevPhoto() {
      if (currentLightboxIndex > 0) {
        openLightbox(currentLightboxIndex - 1);
      } else {
        openLightbox(photos.length - 1);
      }
    }

    // Close lightbox on Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
    });

    // Close lightbox on backdrop click
    document.getElementById('lightbox').addEventListener('click', function(e) {
      if (e.target === this) closeLightbox();
    });

    // ── Contact Form ────────────────────────────────────────────
    function handleSubmit(event) {
      event.preventDefault();
      var valid = true;

      var nameInput = document.getElementById('name');
      var emailInput = document.getElementById('email');
      var messageInput = document.getElementById('message');
      var nameError = document.getElementById('name-error');
      var emailError = document.getElementById('email-error');
      var messageError = document.getElementById('message-error');

      // Reset errors
      nameError.textContent = '';
      emailError.textContent = '';
      messageError.textContent = '';

      if (!nameInput.value.trim()) {
        nameError.textContent = 'Please enter your name';
        valid = false;
      }

      var emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
      if (!emailInput.value.trim()) {
        emailError.textContent = 'Please enter your email';
        valid = false;
      } else if (!emailRegex.test(emailInput.value)) {
        emailError.textContent = 'Please enter a valid email address';
        valid = false;
      }

      if (!messageInput.value.trim()) {
        messageError.textContent = 'Please enter a message';
        valid = false;
      }

      if (valid) {
        document.getElementById('form-success').classList.add('show');
        document.getElementById('contact-form').reset();
        setTimeout(function() {
          document.getElementById('form-success').classList.remove('show');
        }, 5000);
      }

      return false;
    }
  `;
}

// ── Main ────────────────────────────────────────────────────────────

function build() {
  console.log('[build] Starting build...');

  const photos = extractPhotos();
  console.log(`[build] Found ${photos.length} photos`);

  const css = readCSS();
  console.log(`[build] Read CSS (${css.length} chars)`);

  const html = generateHTML(photos, css);
  console.log(`[build] Generated HTML (${html.length} chars)`);

  ensureDir(DIST);
  fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');
  console.log('[build] Wrote dist/index.html');

  // Also copy to root index.html
  fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
  console.log('[build] Wrote index.html (root)');

  console.log('[build] Build complete!');
}

build();

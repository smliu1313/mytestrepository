#!/usr/bin/env node
/**
 * Test script for the Photographer Portfolio.
 * Validates that source files exist and the build output is correct.
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
let passed = 0;
let failed = 0;

function test(name, condition) {
  if (condition) {
    console.log(`  \u2713 ${name}`);
    passed++;
  } else {
    console.log(`  \u2717 ${name}`);
    failed++;
  }
}

function fileExists(filePath) {
  return fs.existsSync(path.join(ROOT, filePath));
}

function fileContains(filePath, text) {
  if (!fileExists(filePath)) return false;
  const content = fs.readFileSync(path.join(ROOT, filePath), 'utf8');
  return content.includes(text);
}

// ── Source File Tests ────────────────────────────────────────────────
console.log('\nSource Files:');
test('package.json exists', fileExists('package.json'));
test('tsconfig.json exists', fileExists('tsconfig.json'));
test('build.js exists', fileExists('build.js'));
test('src/framework/react.ts exists', fileExists('src/framework/react.ts'));
test('src/App.tsx exists', fileExists('src/App.tsx'));
test('src/index.tsx exists', fileExists('src/index.tsx'));
test('src/data/photos.ts exists', fileExists('src/data/photos.ts'));
test('src/styles/main.css exists', fileExists('src/styles/main.css'));
test('src/components/Header.tsx exists', fileExists('src/components/Header.tsx'));
test('src/components/Gallery.tsx exists', fileExists('src/components/Gallery.tsx'));
test('src/components/About.tsx exists', fileExists('src/components/About.tsx'));
test('src/components/Contact.tsx exists', fileExists('src/components/Contact.tsx'));
test('src/components/Footer.tsx exists', fileExists('src/components/Footer.tsx'));

// ── TypeScript Syntax Tests ─────────────────────────────────────────
console.log('\nTypeScript Patterns:');
test('react.ts has interface VNode', fileContains('src/framework/react.ts', 'interface VNode'));
test('react.ts has export function', fileContains('src/framework/react.ts', 'export function'));
test('photos.ts has interface Photo', fileContains('src/data/photos.ts', 'interface Photo'));
test('photos.ts has type Category', fileContains('src/data/photos.ts', 'type Category'));
test('Header.tsx has interface', fileContains('src/components/Header.tsx', 'interface HeaderProps'));
test('Gallery.tsx has interface', fileContains('src/components/Gallery.tsx', 'interface GalleryProps'));

// ── Build Output Tests ──────────────────────────────────────────────
console.log('\nBuild Output:');
test('dist/index.html exists', fileExists('dist/index.html'));
test('index.html exists', fileExists('index.html'));

if (fileExists('dist/index.html')) {
  const html = fs.readFileSync(path.join(ROOT, 'dist/index.html'), 'utf8');
  test('HTML has DOCTYPE', html.startsWith('<!DOCTYPE html>'));
  test('HTML has portfolio section', html.includes('id="portfolio"'));
  test('HTML has about section', html.includes('id="about"'));
  test('HTML has contact section', html.includes('id="contact"'));
  test('HTML has hero section', html.includes('class="hero"'));
  test('HTML has footer', html.includes('class="footer"'));
  test('HTML has inline CSS', html.includes('<style>'));
  test('HTML has inline JS', html.includes('<script>'));
  test('HTML has gallery filtering JS', html.includes('filterGallery'));
  test('HTML has lightbox JS', html.includes('openLightbox'));
  test('HTML has form validation', html.includes('handleSubmit'));
  test('HTML has 12 photos', (html.match(/gallery-item"/g) || []).length === 12);
  test('HTML has responsive viewport meta', html.includes('viewport'));
  test('HTML has dark theme CSS', html.includes('--color-bg'));
}

// ── Old Files Removed ───────────────────────────────────────────────
console.log('\nCleanup:');
test('test_flight_tracker.html removed', !fileExists('test_flight_tracker.html'));
test('css/styles.css removed', !fileExists('css/styles.css'));
test('js/app.js removed', !fileExists('js/app.js'));

// ── Summary ─────────────────────────────────────────────────────────
console.log(`\n${'='.repeat(40)}`);
console.log(`Results: ${passed} passed, ${failed} failed, ${passed + failed} total`);
console.log(`${'='.repeat(40)}\n`);

process.exit(failed > 0 ? 1 : 0);

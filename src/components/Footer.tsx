/**
 * Footer component with copyright, social links, and back-to-top.
 */
import { createElement, VNode, Props } from '../framework/react';

export interface FooterProps extends Props {
  year?: number;
}

export function Footer(_props: FooterProps): VNode {
  const year: number = new Date().getFullYear();

  return createElement('footer', { className: 'footer' },
    createElement('div', { className: 'container' },
      createElement('div', { className: 'footer-grid' },
        createElement('div', { className: 'footer-brand' },
          createElement('h3', null, 'Alexandra Rivers'),
          createElement('p', null, 'Capturing the world, one frame at a time.'),
        ),
        createElement('div', { className: 'footer-links' },
          createElement('h4', null, 'Quick Links'),
          createElement('ul', null,
            createElement('li', null, createElement('a', { href: '#home' }, 'Home')),
            createElement('li', null, createElement('a', { href: '#portfolio' }, 'Portfolio')),
            createElement('li', null, createElement('a', { href: '#about' }, 'About')),
            createElement('li', null, createElement('a', { href: '#contact' }, 'Contact')),
          ),
        ),
        createElement('div', { className: 'footer-social' },
          createElement('h4', null, 'Connect'),
          createElement('div', { className: 'social-icons' },
            createElement('a', { href: '#', 'aria-label': 'Instagram' }, 'Instagram'),
            createElement('a', { href: '#', 'aria-label': 'Flickr' }, 'Flickr'),
            createElement('a', { href: '#', 'aria-label': '500px' }, '500px'),
          ),
        ),
      ),
      createElement('div', { className: 'footer-bottom' },
        createElement('p', null, `\u00A9 ${year} Alexandra Rivers Photography. All rights reserved.`),
        createElement('a', { href: '#home', className: 'back-to-top', 'aria-label': 'Back to top' }, '\u2191 Back to Top'),
      ),
    ),
  );
}

export default Footer;

/**
 * Header component with hero section, navigation, and hamburger menu.
 */
import { createElement, VNode, Props } from '../framework/react';

export interface HeaderProps extends Props {
  photographerName?: string;
  tagline?: string;
}

export function Header(props: HeaderProps): VNode {
  const name: string = (props.photographerName as string) ?? 'Alexandra Rivers Photography';
  const tagline: string = (props.tagline as string) ?? 'Capturing moments that tell your story';

  return createElement('header', { id: 'home', className: 'hero' },
    createElement('nav', { className: 'nav' },
      createElement('div', { className: 'nav-container' },
        createElement('a', { href: '#home', className: 'nav-logo' }, name),
        createElement('button', {
          className: 'hamburger',
          'aria-label': 'Toggle navigation',
          onClick: 'toggleMenu()',
        },
          createElement('span', { className: 'hamburger-line' }),
          createElement('span', { className: 'hamburger-line' }),
          createElement('span', { className: 'hamburger-line' }),
        ),
        createElement('ul', { className: 'nav-links' },
          createElement('li', null, createElement('a', { href: '#home', className: 'nav-link active' }, 'Home')),
          createElement('li', null, createElement('a', { href: '#portfolio', className: 'nav-link' }, 'Portfolio')),
          createElement('li', null, createElement('a', { href: '#about', className: 'nav-link' }, 'About')),
          createElement('li', null, createElement('a', { href: '#contact', className: 'nav-link' }, 'Contact')),
        ),
      ),
    ),
    createElement('div', { className: 'hero-content' },
      createElement('h1', { className: 'hero-title' }, name),
      createElement('p', { className: 'hero-tagline' }, tagline),
      createElement('a', { href: '#portfolio', className: 'hero-cta' }, 'View My Work'),
    ),
    createElement('div', { className: 'hero-overlay' }),
  );
}

export default Header;

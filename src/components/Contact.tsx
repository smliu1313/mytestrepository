/**
 * Contact form component with name, email, message fields and social links.
 */
import { createElement, VNode, Props } from '../framework/react';

export interface ContactProps extends Props {
  email?: string;
}

interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

const socialLinks: SocialLink[] = [
  { name: 'Instagram', url: 'https://instagram.com', icon: '\uD83D\uDCF7' },
  { name: 'Flickr', url: 'https://flickr.com', icon: '\uD83C\uDF0D' },
  { name: '500px', url: 'https://500px.com', icon: '\uD83C\uDFAF' },
];

export function Contact(_props: ContactProps): VNode {
  return createElement('section', { id: 'contact', className: 'contact-section' },
    createElement('div', { className: 'container' },
      createElement('h2', { className: 'section-title' }, 'Get In Touch'),
      createElement('p', { className: 'section-subtitle' },
        'Have a project in mind? Let\'s create something beautiful together.',
      ),
      createElement('div', { className: 'contact-grid' },
        createElement('form', {
          className: 'contact-form',
          id: 'contact-form',
          onsubmit: 'return handleSubmit(event)',
        },
          createElement('div', { className: 'form-group' },
            createElement('label', { htmlFor: 'name', className: 'form-label' }, 'Name'),
            createElement('input', {
              type: 'text',
              id: 'name',
              name: 'name',
              className: 'form-input',
              placeholder: 'Your full name',
              required: true,
            }),
            createElement('span', { className: 'form-error', id: 'name-error' }),
          ),
          createElement('div', { className: 'form-group' },
            createElement('label', { htmlFor: 'email', className: 'form-label' }, 'Email'),
            createElement('input', {
              type: 'email',
              id: 'email',
              name: 'email',
              className: 'form-input',
              placeholder: 'your@email.com',
              required: true,
            }),
            createElement('span', { className: 'form-error', id: 'email-error' }),
          ),
          createElement('div', { className: 'form-group' },
            createElement('label', { htmlFor: 'message', className: 'form-label' }, 'Message'),
            createElement('textarea', {
              id: 'message',
              name: 'message',
              className: 'form-input form-textarea',
              placeholder: 'Tell me about your project...',
              rows: 6,
              required: true,
            }),
            createElement('span', { className: 'form-error', id: 'message-error' }),
          ),
          createElement('button', { type: 'submit', className: 'form-submit' }, 'Send Message'),
          createElement('div', { id: 'form-success', className: 'form-success' },
            'Thank you! Your message has been sent.',
          ),
        ),
        createElement('div', { className: 'contact-info' },
          createElement('div', { className: 'contact-detail' },
            createElement('h4', null, 'Based In'),
            createElement('p', null, 'Portland, Oregon'),
          ),
          createElement('div', { className: 'contact-detail' },
            createElement('h4', null, 'Email'),
            createElement('p', null, 'hello@alexandrarivers.com'),
          ),
          createElement('div', { className: 'contact-detail' },
            createElement('h4', null, 'Availability'),
            createElement('p', null, 'Available for bookings worldwide'),
          ),
          createElement('div', { className: 'social-links' },
            createElement('h4', null, 'Follow My Work'),
            createElement('div', { className: 'social-icons' },
              ...socialLinks.map((link: SocialLink) =>
                createElement('a', {
                  href: link.url,
                  className: 'social-link',
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  'aria-label': link.name,
                }, `${link.icon} ${link.name}`),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export default Contact;

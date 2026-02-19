/**
 * About section component with photographer bio, skills, and equipment.
 */
import { createElement, VNode, Props } from '../framework/react';

export interface AboutProps extends Props {
  name?: string;
}

interface Skill {
  name: string;
  level: number;
}

const skills: Skill[] = [
  { name: 'Landscape Photography', level: 95 },
  { name: 'Portrait Photography', level: 90 },
  { name: 'Street Photography', level: 85 },
  { name: 'Photo Editing', level: 92 },
  { name: 'Lighting & Composition', level: 88 },
];

const equipment: string[] = [
  'Sony A7R V',
  'Canon EOS R5',
  'Sony 24-70mm f/2.8 GM II',
  'Canon RF 85mm f/1.2L',
  'Sony 70-200mm f/2.8 GM II',
  'Profoto B10 Plus',
  'DJI Mavic 3 Pro',
  'Gitzo Systematic Tripod',
];

export function About(_props: AboutProps): VNode {
  return createElement('section', { id: 'about', className: 'about-section' },
    createElement('div', { className: 'container' },
      createElement('h2', { className: 'section-title' }, 'About Me'),
      createElement('div', { className: 'about-grid' },
        createElement('div', { className: 'about-image' },
          createElement('div', { className: 'about-image-placeholder' }),
        ),
        createElement('div', { className: 'about-content' },
          createElement('h3', { className: 'about-name' }, 'Alexandra Rivers'),
          createElement('p', { className: 'about-bio' },
            'With over 15 years behind the lens, I have dedicated my life to capturing the extraordinary in the ordinary. My journey began in the misty valleys of the Pacific Northwest, where I first discovered the transformative power of light and shadow. Today, my work spans landscapes, portraits, street scenes, and the natural world \u2014 each frame a testament to the beauty that surrounds us.',
          ),
          createElement('p', { className: 'about-bio' },
            'I believe every photograph should tell a story, evoke an emotion, and invite the viewer to see the world through a different lens. Whether I\'m scaling mountain peaks at dawn or finding poetry in city streets at dusk, my mission remains the same: to create images that resonate deeply and endure.',
          ),
          createElement('div', { className: 'about-skills' },
            createElement('h4', null, 'Specialties'),
            ...skills.map((skill: Skill) =>
              createElement('div', { className: 'skill-bar' },
                createElement('div', { className: 'skill-info' },
                  createElement('span', { className: 'skill-name' }, skill.name),
                  createElement('span', { className: 'skill-level' }, `${skill.level}%`),
                ),
                createElement('div', { className: 'skill-track' },
                  createElement('div', { className: 'skill-fill', style: `width: ${skill.level}%` }),
                ),
              ),
            ),
          ),
          createElement('div', { className: 'about-equipment' },
            createElement('h4', null, 'Equipment'),
            createElement('ul', { className: 'equipment-list' },
              ...equipment.map((item: string) =>
                createElement('li', null, item),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export default About;

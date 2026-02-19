/**
 * Gallery component with photo grid, category filtering, and lightbox modal.
 */
import { createElement, VNode, Props } from '../framework/react';
import { photos, categories, Photo, Category } from '../data/photos';

export interface GalleryProps extends Props {
  initialCategory?: Category;
}

function PhotoCard(props: { photo: Photo; index: number }): VNode {
  const { photo, index } = props;

  return createElement('div', {
    className: 'gallery-item',
    'data-category': photo.category,
    'data-index': String(index),
    onClick: `openLightbox(${index})`,
  },
    createElement('div', {
      className: 'gallery-image',
      style: `background: ${photo.gradient}; aspect-ratio: ${photo.width}/${photo.height};`,
    }),
    createElement('div', { className: 'gallery-overlay' },
      createElement('h3', { className: 'gallery-item-title' }, photo.title),
      createElement('span', { className: 'gallery-item-category' }, photo.category),
    ),
  );
}

function FilterButton(props: { category: Category; isActive: boolean }): VNode {
  const { category, isActive } = props;
  const label: string = category.charAt(0).toUpperCase() + category.slice(1);

  return createElement('button', {
    className: `filter-btn${isActive ? ' active' : ''}`,
    'data-category': category,
    onClick: `filterGallery('${category}')`,
  }, label);
}

export function Gallery(_props: GalleryProps): VNode {
  const activeCategory: Category = 'all';

  return createElement('section', { id: 'portfolio', className: 'gallery-section' },
    createElement('div', { className: 'container' },
      createElement('h2', { className: 'section-title' }, 'Portfolio'),
      createElement('p', { className: 'section-subtitle' }, 'A curated collection of my finest work'),
      createElement('div', { className: 'filter-bar' },
        ...categories.map((cat: Category) =>
          FilterButton({ category: cat, isActive: cat === activeCategory })
        ),
      ),
      createElement('div', { className: 'gallery-grid' },
        ...photos.map((photo: Photo, index: number) =>
          PhotoCard({ photo, index })
        ),
      ),
    ),
    // Lightbox modal
    createElement('div', { id: 'lightbox', className: 'lightbox' },
      createElement('button', { className: 'lightbox-close', onClick: 'closeLightbox()' }, '\u00D7'),
      createElement('button', { className: 'lightbox-prev', onClick: 'prevPhoto()' }, '\u2039'),
      createElement('button', { className: 'lightbox-next', onClick: 'nextPhoto()' }, '\u203A'),
      createElement('div', { className: 'lightbox-content' },
        createElement('div', { id: 'lightbox-image', className: 'lightbox-image' }),
        createElement('div', { className: 'lightbox-info' },
          createElement('h3', { id: 'lightbox-title', className: 'lightbox-title' }),
          createElement('p', { id: 'lightbox-description', className: 'lightbox-description' }),
        ),
      ),
    ),
  );
}

export default Gallery;

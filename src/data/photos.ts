/**
 * Sample photo data for the photographer portfolio gallery.
 * Since we cannot include actual images, each photo has a gradient
 * definition that creates a visually appealing placeholder.
 */

export interface Photo {
  id: number;
  title: string;
  category: 'landscape' | 'portrait' | 'street' | 'nature';
  description: string;
  width: number;
  height: number;
  gradient: string;
}

export type Category = 'all' | 'landscape' | 'portrait' | 'street' | 'nature';

export const categories: Category[] = ['all', 'landscape', 'portrait', 'street', 'nature'];

export const photos: Photo[] = [
  {
    id: 1,
    title: 'Golden Hour Peaks',
    category: 'landscape',
    description: 'Mountain range bathed in warm golden light during sunset',
    width: 800,
    height: 600,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 50%, #4facfe 100%)',
  },
  {
    id: 2,
    title: 'Urban Solitude',
    category: 'street',
    description: 'A lone figure walking through rain-soaked city streets at night',
    width: 600,
    height: 800,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  {
    id: 3,
    title: 'Morning Dew',
    category: 'nature',
    description: 'Close-up of dewdrops on spider web in early morning light',
    width: 800,
    height: 600,
    gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  },
  {
    id: 4,
    title: 'The Dreamer',
    category: 'portrait',
    description: 'Contemplative portrait with soft window light and bokeh background',
    width: 600,
    height: 800,
    gradient: 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)',
  },
  {
    id: 5,
    title: 'Misty Valley',
    category: 'landscape',
    description: 'Fog rolling through a lush green valley at dawn',
    width: 800,
    height: 500,
    gradient: 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
  },
  {
    id: 6,
    title: 'Neon Nights',
    category: 'street',
    description: 'Vibrant neon signs reflecting off wet pavement in the city',
    width: 800,
    height: 600,
    gradient: 'linear-gradient(135deg, #f43b47 0%, #453a94 100%)',
  },
  {
    id: 7,
    title: 'Wild Orchid',
    category: 'nature',
    description: 'Rare orchid species found deep in the tropical rainforest',
    width: 600,
    height: 800,
    gradient: 'linear-gradient(135deg, #c471f5 0%, #fa71cd 100%)',
  },
  {
    id: 8,
    title: 'Essence',
    category: 'portrait',
    description: 'Black and white portrait capturing raw emotion and character',
    width: 600,
    height: 800,
    gradient: 'linear-gradient(135deg, #434343 0%, #000000 100%)',
  },
  {
    id: 9,
    title: 'Desert Sunset',
    category: 'landscape',
    description: 'Vast desert landscape with dramatic sky at twilight',
    width: 800,
    height: 500,
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  },
  {
    id: 10,
    title: 'Market Day',
    category: 'street',
    description: 'Bustling street market with colorful stalls and characters',
    width: 800,
    height: 600,
    gradient: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  },
  {
    id: 11,
    title: 'Autumn Canopy',
    category: 'nature',
    description: 'Looking up through a canopy of golden autumn leaves',
    width: 800,
    height: 600,
    gradient: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  },
  {
    id: 12,
    title: 'Resilience',
    category: 'portrait',
    description: 'Environmental portrait of an artisan in their workshop',
    width: 800,
    height: 600,
    gradient: 'linear-gradient(135deg, #5ee7df 0%, #b490ca 100%)',
  },
];

export default photos;

/**
 * Main App component that composes all sections of the photographer portfolio.
 */
import { createElement, VNode, Props } from './framework/react';
import { Header } from './components/Header';
import { Gallery } from './components/Gallery';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';

export interface AppProps extends Props {
  title?: string;
}

export function App(_props: AppProps): VNode {
  return createElement('div', { className: 'app', id: 'app' },
    Header({ photographerName: 'Alexandra Rivers Photography', tagline: 'Capturing moments that tell your story' }),
    Gallery({ initialCategory: 'all' }),
    About({ name: 'Alexandra Rivers' }),
    Contact({ email: 'hello@alexandrarivers.com' }),
    Footer({ year: new Date().getFullYear() }),
  );
}

export default App;

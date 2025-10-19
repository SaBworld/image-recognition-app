'use client';

import { useEffect } from 'react';

/**
 * Loads Ionic PWA Elements for Capacitor plugins to work in the browser
 */
export default function PWAElementsLoader() {
  useEffect(() => {
    // Dynamically import and initialize PWA elements
    import('@ionic/pwa-elements/loader').then((loader) => {
      loader.defineCustomElements(window);
    });
  }, []);

  return null;
}


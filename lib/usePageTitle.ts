import { useEffect } from 'react';
import { tr } from './lang';

/** The site-wide title (index.html), restored when a page with its own title unmounts. */
export const defaultTitle = () => tr("Aaria's Blue Elephant | Creating an Inclusive World", "Aaria's Blue Elephant | Creando un mundo inclusivo");

/**
 * Sets the browser tab title while a page is shown. The build writes the same
 * title into the page's HTML (prerender.js) for search engines; this keeps it
 * right during in-app navigation and puts the default back on the way out.
 */
export function usePageTitle(title: string | undefined) {
  useEffect(() => {
    if (!title) return;
    document.title = title;
    return () => { document.title = defaultTitle(); };
  }, [title]);
}

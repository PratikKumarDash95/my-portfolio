const hashToPath = {

  '#top': '/',

  '#work': '/work',

  '#projects': '/work',

  '#about': '/about',

  '#certifications': '/certificates',

  '#certificates': '/certificates',

  '#contact': '/contact',

};



export function toCleanPath(href) {

  if (!href) return '/';

  if (hashToPath[href]) return hashToPath[href];

  if (href.startsWith('#')) return '/';

  return href;

}



export function isInternalPath(href) {

  if (!href) return false;

  return href.startsWith('#') || (href.startsWith('/') && !href.startsWith('//'));

}



export function scrollToPath(path) {

  const clean = toCleanPath(path);

  if (window.location.pathname !== clean) {

    window.history.pushState({}, '', clean);

  }

  window.dispatchEvent(new PopStateEvent('popstate'));

}



export function handleNavClick(e, href) {

  if (!isInternalPath(href)) return;

  e.preventDefault();

  scrollToPath(href);

}

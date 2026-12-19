const SECTION_PATHS = {
  '/': 'top',
  '/work': 'work',
  '/about': 'about',
  '/projects': 'projects',
  '/certifications': 'certifications',
  '/contact': 'contact',
};

export function toCleanPath(href) {
  if (!href) return '/';
  if (href === '#top' || href === '#') return '/';
  if (href.startsWith('#')) {
    const slug = href.slice(1).toLowerCase();
    return slug === 'top' ? '/' : `/${slug}`;
  }
  return href;
}

export function isInternalPath(href) {
  if (!href) return false;
  return href.startsWith('#') || (href.startsWith('/') && !href.startsWith('//'));
}

export function scrollToPath(path, smooth = true) {
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');
  const sectionId = SECTION_PATHS[clean];

  if (clean === '/' || sectionId === 'top') {
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
    return;
  }

  const targetId = sectionId || clean.slice(1);
  const el = document.getElementById(targetId);
  if (el) {
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
  }
}

export function handleNavClick(e, href) {
  if (!isInternalPath(href)) return;
  e.preventDefault();
  const cleanPath = toCleanPath(href);
  if (window.location.pathname !== cleanPath || window.location.hash) {
    window.history.pushState({}, '', cleanPath);
  }
  scrollToPath(cleanPath, true);
}

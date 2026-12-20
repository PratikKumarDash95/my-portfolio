import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import WorkSection from './components/WorkSection.jsx';
import AboutSection from './components/AboutSection.jsx';
import ProjectsSection from './components/ProjectsSection.jsx';
import CertificationsSection from './components/CertificationsSection.jsx';
import ContactSection from './components/ContactSection.jsx';
import Footer from './components/Footer.jsx';
import CoffeeModal from './components/CoffeeModal.jsx';
import IntroSplash, { hasSeenIntro } from './components/IntroSplash.jsx';
import { fetchSiteData, resolveAssetUrl } from './api/client.js';
import { scrollToPath, toCleanPath } from './utils/nav.js';
import {
  fallbackSiteConfig,
  fallbackProjects,
  fallbackCertifications,
} from './data/fallback.js';

const ADMIN_URL = (import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174').replace(/\/$/, '');

export default function App() {
  const [siteConfig, setSiteConfig] = useState(fallbackSiteConfig);
  const [projects, setProjects] = useState(fallbackProjects);
  const [projectSource, setProjectSource] = useState('fallback');
  const [certifications, setCertifications] = useState(fallbackCertifications);
  const [coffeeOpen, setCoffeeOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro());

  const loadSite = useCallback(async () => {
    const res = await fetchSiteData();
    setSiteConfig(res.config);
    setProjects(res.projects);
    setProjectSource(res.source);
    setCertifications(res.certifications);
  }, []);

  useEffect(() => {
    loadSite();
  }, [loadSite]);

  // Keep URLs clean (strip legacy #hashes and support direct /work, /about, /projects, /contact)
  useEffect(() => {
    if (window.location.hash) {
      const clean = toCleanPath(window.location.hash);
      window.history.replaceState({}, '', clean);
      scrollToPath(clean, false);
    } else if (window.location.pathname !== '/') {
      scrollToPath(window.location.pathname, false);
    }

    const onPopState = () => scrollToPath(window.location.pathname, true);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const preloadUrls = [
    'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758974/pratik-portfolio/logo.png',
    resolveAssetUrl(siteConfig.hero?.bgImage),
    resolveAssetUrl(siteConfig.hero?.portraitImage),
    resolveAssetUrl(siteConfig.about?.universityLogo),
    ...certifications.map((c) => resolveAssetUrl(c.image)),
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {showIntro && (
        <IntroSplash
          preloadUrls={preloadUrls}
          onDone={() => setShowIntro(false)}
        />
      )}
      <Navbar data={siteConfig.navbar} />
      <main>
        <Hero
          data={siteConfig.hero}
          coffee={siteConfig.coffee}
          onOpenCoffee={() => setCoffeeOpen(true)}
        />
        <WorkSection data={siteConfig.work} />
        <AboutSection data={siteConfig.about} />
        <ProjectsSection
          section={siteConfig.projectsSection}
          projects={projects}
          source={projectSource}
        />
        <CertificationsSection
          section={siteConfig.certificationsSection}
          certifications={certifications}
        />
        <ContactSection data={siteConfig.contact} />
      </main>
      <Footer
        data={siteConfig.footer}
        coffee={siteConfig.coffee}
        onOpenAdmin={() => {
          window.open(ADMIN_URL, '_blank', 'noopener,noreferrer');
        }}
        onOpenCoffee={() => setCoffeeOpen(true)}
      />

      {siteConfig.coffee?.enabled !== false && (
        <CoffeeModal
          open={coffeeOpen}
          onClose={() => setCoffeeOpen(false)}
          config={siteConfig.coffee}
          ownerName={siteConfig.about?.name || 'Pratik Kumar Dash'}
        />
      )}
    </div>
  );
}

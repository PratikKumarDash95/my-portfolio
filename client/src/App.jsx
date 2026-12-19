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
import AdminPanel from './components/admin/AdminPanel.jsx';
import { fetchSiteData } from './api/client.js';
import {
  fallbackSiteConfig,
  fallbackProjects,
  fallbackCertifications,
} from './data/fallback.js';

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [siteConfig, setSiteConfig] = useState(fallbackSiteConfig);
  const [projects, setProjects] = useState(fallbackProjects);
  const [projectSource, setProjectSource] = useState('fallback');
  const [certifications, setCertifications] = useState(fallbackCertifications);
  const [coffeeOpen, setCoffeeOpen] = useState(false);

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

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
      setPathname(to);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  if (pathname.startsWith('/admin')) {
    return (
      <AdminPanel
        onNavigateHome={() => navigate('/')}
        onSiteUpdated={loadSite}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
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
        onOpenAdmin={() => navigate('/admin')}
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

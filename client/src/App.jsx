import { useEffect, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import WorkSection from './components/WorkSection.jsx';
import AboutSection from './components/AboutSection.jsx';
import ProjectsSection from './components/ProjectsSection.jsx';
import CertificationsSection from './components/CertificationsSection.jsx';
import ContactSection from './components/ContactSection.jsx';
import Footer from './components/Footer.jsx';
import { fetchProjects, fetchCertifications } from './api/client.js';
import { fallbackProjects, fallbackCertifications } from './data/fallback.js';

export default function App() {
  const [projects, setProjects] = useState(fallbackProjects);
  const [projectSource, setProjectSource] = useState('fallback');
  const [certifications, setCertifications] = useState(fallbackCertifications);

  useEffect(() => {
    let active = true;
    Promise.all([fetchProjects(), fetchCertifications()]).then(([projRes, certRes]) => {
      if (!active) return;
      setProjects(projRes.data);
      setProjectSource(projRes.source);
      setCertifications(certRes.data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />
      <main>
        <Hero />
        <WorkSection />
        <AboutSection />
        <ProjectsSection projects={projects} source={projectSource} />
        <CertificationsSection certifications={certifications} />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

import React, { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import RouteTracker from './components/RouteTracker';
import { PortfolioProvider } from './context/PortfolioProvider';
import { usePortfolio } from './context/usePortfolio';
import { ThemeContext } from './context/ThemeContext';
import { normalizeSectionSettings } from './data/portfolioData';

const Hero = lazy(() => import('./components/Hero'));
const About = lazy(() => import('./components/About'));
const Skills = lazy(() => import('./components/Skills'));
const Experience = lazy(() => import('./components/Experience'));
const Projects = lazy(() => import('./components/Projects'));
const Education = lazy(() => import('./components/Education'));
const Certificates = lazy(() => import('./components/Certificates'));
const Contact = lazy(() => import('./components/Contact'));
const Admin = lazy(() => import('./components/Admin'));

function PortfolioHome({ sectionSettings }) {
  const components = { hero: Hero, about: About, projects: Projects, skills: Skills, experience: Experience, education: Education, certificates: Certificates, contact: Contact };

  return (
    <>
      {normalizeSectionSettings(sectionSettings).filter(({ enabled }) => enabled).map(({ id }) => {
        const Section = components[id];
        return Section ? <Section key={id} /> : null;
      })}
    </>
  );
}

function SiteFooter({ profile }) {
  const [noteIndex, setNoteIndex] = useState(0);
  const [time, setTime] = useState(() => new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit',
  }).format(new Date()));
  const notes = ['Designed and built by me, with too much chai.', 'Still tweaking the spacing. Probably always will.'];
  const updatedDate = new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi', month: 'short', day: 'numeric', year: 'numeric',
  }).format(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTime(new Intl.DateTimeFormat('en-PK', {
        timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit',
      }).format(new Date()));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <footer className="site-footer relative z-10">
      <div className="site-footer-inner">
        <span className="site-footer-brand">{profile.brand}<span>.</span></span>
        <button className="site-footer-note" type="button" onClick={() => setNoteIndex((index) => (index + 1) % notes.length)}>{notes[noteIndex]}</button>
        <time dateTime={new Date().toISOString()}>Updated {updatedDate} · Rawalpindi {time}</time>
      </div>
    </footer>
  );
}

function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    // Default to light mode if no preference is saved
    return savedTheme ? savedTheme === 'dark' : false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <PortfolioProvider>
        <Router>
          <RouteTracker />
          <AppRoutes />
        </Router>
      </PortfolioProvider>
    </ThemeContext.Provider>
  );
}

function AppRoutes() {
  const location = useLocation();
  const { data } = usePortfolio();
  const { profile } = data;
  const sectionSettings = normalizeSectionSettings(data.sectionSettings);
  const isSectionEnabled = (sectionId) => sectionSettings.some((section) => section.id === sectionId && section.enabled);
  const isAdmin = location.pathname.startsWith('/admin');
  const cursorRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    const moveCursor = (event) => {
      cursorRef.current?.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursorRef.current?.style.setProperty('--cursor-y', `${event.clientY}px`);
    };
    const setCursorTarget = (event) => {
      const target = event.type === 'pointerout' ? event.relatedTarget : event.target;
      cursorRef.current?.classList.toggle('is-over-link', target instanceof Element && Boolean(target.closest('a, button')));
    };
    document.addEventListener('pointermove', moveCursor);
    document.addEventListener('pointerover', setCursorTarget);
    document.addEventListener('pointerout', setCursorTarget);
    return () => {
      document.removeEventListener('pointermove', moveCursor);
      document.removeEventListener('pointerover', setCursorTarget);
      document.removeEventListener('pointerout', setCursorTarget);
    };
  }, []);

  return (
    <div className={`min-h-screen ${isAdmin ? '' : 'portfolio-site'}`}>
      {!isAdmin && <div ref={cursorRef} className="custom-cursor" aria-hidden="true" />}
      {isAdmin ? (
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <Routes>
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Admin />} />
          </Routes>
        </Suspense>
      ) : (
        <>
          <Navbar />
          <main className="relative z-10 w-full">
            <Suspense fallback={<div className="min-h-[65vh]" aria-busy="true" />}>
              <Routes>
                <Route path="/" element={<PortfolioHome sectionSettings={sectionSettings} />} />
                <Route path="/about" element={isSectionEnabled('about') ? <About /> : <Navigate to="/" replace />} />
                <Route path="/skills" element={isSectionEnabled('skills') ? <Skills /> : <Navigate to="/" replace />} />
                <Route path="/experience" element={isSectionEnabled('experience') ? <Experience /> : <Navigate to="/" replace />} />
                <Route path="/projects" element={isSectionEnabled('projects') ? <Projects /> : <Navigate to="/" replace />} />
                <Route path="/education" element={isSectionEnabled('education') ? <Education /> : <Navigate to="/" replace />} />
                <Route path="/certificates" element={isSectionEnabled('certificates') ? <Certificates /> : <Navigate to="/" replace />} />
                <Route path="/contact" element={isSectionEnabled('contact') ? <Contact /> : <Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <SiteFooter profile={profile} />
        </>
      )}
    </div>
  );
}

export default App;

import React, { useState, useEffect, useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { usePortfolio } from '../context/usePortfolio';
import { normalizeSectionSettings } from '../data/portfolioData';
import './Navbar.css';

const NAV_LINKS = [
  { name: 'About', to: '/about', sectionId: 'about' },
  { name: 'Work', to: '/projects', sectionId: 'projects' },
  { name: 'Experience', to: '/experience', sectionId: 'experience' },
  { name: 'Contact', to: '/contact', sectionId: 'contact' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [time, setTime] = useState(() => new Intl.DateTimeFormat('en-PK', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit' }).format(new Date()));
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const { data: { profile, contact, sectionSettings } } = usePortfolio();
  const enabledSectionIds = new Set(normalizeSectionSettings(sectionSettings).filter(({ enabled }) => enabled).map(({ id }) => id));
  const sectionOrder = new Map(normalizeSectionSettings(sectionSettings).map(({ id }, index) => [id, index]));
  const visibleNavLinks = NAV_LINKS
    .filter(({ sectionId }) => enabledSectionIds.has(sectionId))
    .sort((first, second) => sectionOrder.get(first.sectionId) - sectionOrder.get(second.sectionId));

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTime(new Intl.DateTimeFormat('en-PK', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit' }).format(new Date()));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const city = contact.location.split(',').slice(-2, -1)[0]?.trim() || 'Rawalpindi';

  return (
    <header className={`portfolio-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="portfolio-nav-inner">
        <div className="portfolio-nav-identity">
          <NavLink to="/" className="portfolio-brand"><img src="/favicon.svg" alt="" aria-hidden="true" />{profile.brand}<span>.</span></NavLink>
          <span className="portfolio-nav-time">{city} — {time}</span>
        </div>
        <div className="portfolio-nav-right">
          <nav className="portfolio-nav-links" aria-label="Main navigation">
            {visibleNavLinks.map(({ name, to }) => <NavLink key={name} to={to} className={({ isActive }) => `portfolio-nav-link ${isActive ? 'is-active' : ''}`}>{name}</NavLink>)}
            <NavLink to="/admin" className={({ isActive }) => `portfolio-nav-link ${isActive ? 'is-active' : ''}`}>Admin</NavLink>
          </nav>
          <span className="portfolio-availability"><span /> Available for work</span>
          <button type="button" onClick={toggleTheme} className="portfolio-theme-toggle" aria-label={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}>
            {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button type="button" className="portfolio-menu-toggle" aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      {isOpen && (
        <nav className="portfolio-mobile-menu" aria-label="Mobile navigation">
          {visibleNavLinks.map(({ name, to }) => <NavLink key={name} to={to} onClick={() => setIsOpen(false)}>{name}</NavLink>)}
          <NavLink to="/admin" onClick={() => setIsOpen(false)}>Admin</NavLink>
          <span className="portfolio-availability"><span /> Available for work</span>
        </nav>
      )}
      </div>
    </header>
  );
};

export default Navbar;

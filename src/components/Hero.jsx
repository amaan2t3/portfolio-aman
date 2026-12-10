import { ArrowDownRight, ArrowUpRight, FileDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackButtonClick } from '../utils/analytics';
import { usePortfolio } from '../context/usePortfolio';
import './Hero.css';

const Hero = () => {
  const { data } = usePortfolio();
  const { profile, contact } = data;

  return (
    <section className="hero-section" id="hero">
      <div className="hero-content editorial-shell">
        <div className="hero-copy">
          <div className="hero-overline">
            <span>Full-stack developer</span>
            <span className="hero-overline-rule" />
            <span>{contact.location.split(',').slice(-2, -1)[0]?.trim() || 'Rawalpindi'}, PK</span>
          </div>

          <h1 className="hero-title">
            <span>I build things</span>
            <span>for the web —</span>
            <span><em>front to back,</em></span>
            <span>and sometimes</span>
            <span>at 3 a.m.<i>.</i></span>
          </h1>

          <p className="hero-intro">I&apos;m {profile.name}, a BSIT student who works across React, Node, and the bits in between. I like projects with a real place, a real problem, and someone waiting to use them.</p>

          <div className="hero-actions">
            <Link
              to="/projects"
              onClick={() => trackButtonClick('hero_actions', 'Selected work')}
              className="hero-work-link"
            >
              See what I&apos;ve been making <ArrowDownRight size={16} />
            </Link>
            <svg className="hero-arrow-doodle hand-doodle" viewBox="0 0 116 47" fill="none" aria-hidden="true"><path d="M4 13c31-13 65-10 91 5 5 3 8 7 11 12m0 0-13-3m13 3-2-13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>

          <div className="hero-bottom">
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackButtonClick('hero_actions', 'Download Resume')}
              className="hero-resume-link"
            >
              <FileDown size={14} /> Résumé, if you prefer PDFs
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <figure className="hero-polaroid">
            <img src={data.about.image} alt={profile.name} fetchPriority="high" decoding="async" />
            <figcaption>{profile.name.split(' ')[0]}, between classes &amp; commits</figcaption>
          </figure>
          <span className="hero-photo-index">A STUDY IN PROGRESS · 2026</span>
        </div>
      </div>

      <Link className="hero-scroll-hint" to="/about"><span>A little more about me</span><ArrowUpRight size={14} /></Link>
    </section>
  );
};

export default Hero;

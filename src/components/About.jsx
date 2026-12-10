import React from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/usePortfolio';
import './About.css';

const About = () => {
  const { data: { about, profile } } = usePortfolio();

  return (
    <section id="about" className="about-section editorial-section">
      <div className="editorial-shell">
        <div className="section-marker"><span>01</span><span>About</span></div>
        <div className="editorial-heading">
          <h2>I like the bit where<br />it starts <em>working.</em></h2>
          <p>Not a lifelong coding prodigy story. I got curious, kept pulling at the thread, and eventually started making things people could use.</p>
        </div>
        <div className="about-layout">
          <figure className="about-photo-card">
            <img src={about.image} alt={profile.name} width="900" height="1158" loading="lazy" decoding="async" />
            <figcaption>{profile.name.split(' ')[0]} · Rawalpindi, 2026</figcaption>
          </figure>
          <div className="about-copy-card">
            <div className="about-paragraphs">
              {about.paragraphs.slice(0, 2).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
            <p className="about-now-line">I&apos;m studying Information Technology at National Skills University Islamabad and looking for a good internship where I can be useful and learn fast.</p>
            <div className="about-currently">
              <span className="about-currently-label">Lately<svg className="about-doodle hand-doodle" viewBox="0 0 62 10" fill="none" aria-hidden="true"><path d="M2 7c14-5 35-5 58-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg></span>
              <dl>
                <div><dt>Building</dt><dd>PlayArena, a futsal booking project for Rawalpindi and Skardu.</dd></div>
                <div><dt>Reading</dt><dd>PostgreSQL docs, one tab at a time.</dd></div>
                <div><dt>Listening to</dt><dd>Coke Studio while pretending not to check console logs.</dd></div>
              </dl>
            </div>
            <Link to="/experience" className="about-more-link site-link">A little more of the story <span>↗</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;

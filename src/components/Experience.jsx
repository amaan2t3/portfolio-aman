import React from 'react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/usePortfolio';

const Experience = () => {
  const { data: { experience: experienceData } } = usePortfolio();

  return (
    <section id="experience" className="experience-section editorial-section">
      <div className="editorial-shell">
        <div className="section-marker"><span>04</span><span>Experience</span></div>
        <div className="editorial-heading">
          <h2>Learning by<br /><em>doing the work.</em></h2>
          <p>Two internships, plenty of new tabs open. I&apos;ve been learning what it means to ship with a team and keep showing up.</p>
        </div>
        <div className="experience-table">
          {experienceData.map((item) => (
            <article className="experience-row" key={`${item.company}-${item.title}`}>
              <time>{item.period}</time>
              <div><h3>{item.title}</h3><span className="experience-company">{item.company}</span></div>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        <Link to="/education" className="experience-education-link"><span>Also on the syllabus</span><span>Education &amp; certificates ↗</span></Link>
      </div>
    </section>
  );
};

export default Experience;

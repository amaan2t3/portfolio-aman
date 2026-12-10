import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';
import './Education.css';

const Education = () => {
  const { data: { education: educationData } } = usePortfolio();
  const [current, ...earlier] = educationData;

  return (
    <section id="education" className="education-section editorial-section">
      <div className="editorial-shell">
        <div className="section-marker"><span>05</span><span>Study</span></div>
        <div className="editorial-heading">
          <h2>Some things<br />take <em>practice.</em></h2>
          <p>Formal study, a couple of focused courses, and a lot of learning by building things that sometimes break.</p>
        </div>
        {current && (
          <div className="education-current">
            <div className="education-current-image">
              {current.image && <img src={current.image} alt={`${current.institution} campus`} loading="lazy" decoding="async" />}
              <span>{current.period}</span>
            </div>
            <div className="education-current-copy">
              <span>ON THE BOOKS RIGHT NOW</span>
              <h3>{current.degree}</h3>
              <p>{current.institution}</p>
              <small>Information technology, a growing list of side projects, and notes I should probably organize.</small>
            </div>
          </div>
        )}
        <div className="education-earlier">
          <span className="education-earlier-label">Before that</span>
          <div>{earlier.map((item) => (
            <article key={`${item.degree}-${item.institution}`}>
              <span>{item.period}</span><div><h4>{item.degree}</h4><p>{item.institution}</p></div><ArrowUpRight size={15} aria-hidden="true" />
            </article>
          ))}</div>
        </div>
      </div>
    </section>
  );
};

export default Education;

import React from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';
import './Certificates.css';

const Certificates = () => {
  const { data: { certificates } } = usePortfolio();

  return (
    <section id="certificates" className="certificates-section editorial-section">
      <div className="editorial-shell">
        <div className="section-marker"><span>06</span><span>Certificates</span></div>
        <div className="editorial-heading">
          <h2>A few things<br />I&apos;ve <em>finished.</em></h2>
          <p>Small milestones, each attached to something new I can now try to make.</p>
        </div>
        <div className="certificate-ledger">
          {certificates.map((cert, index) => (
            <article className="certificate-row" key={`${cert.title}-${index}`}>
              {cert.image ? (
                <a className="certificate-thumb" href={cert.image} target="_blank" rel="noopener noreferrer" aria-label={`View ${cert.title} certificate image`}>
                  <img src={cert.image} alt="" loading="lazy" decoding="async" />
                </a>
              ) : <span className="certificate-thumb certificate-thumb-empty"><FileText size={17} aria-hidden="true" /></span>}
              <span className="certificate-index">0{index + 1}</span>
              <div><h3>{cert.title}</h3><p>{cert.issuer}</p></div>
              <time>{cert.date}</time>
              {cert.link && <a className="certificate-document-link" href={cert.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${cert.title} certificate`}><ExternalLink size={15} /></a>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Certificates;

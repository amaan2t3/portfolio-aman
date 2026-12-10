import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { trackProjectClick } from '../utils/analytics';
import { usePortfolio } from '../context/usePortfolio';
import './Projects.css';

const Projects = () => {
  const { data: { projects } } = usePortfolio();
  const [preview, setPreview] = useState(null);
  const featuredProject = projects[0];
  const remainingProjects = projects.slice(1);
  const featuredTech = featuredProject ? [
    ...featuredProject.tech
      .filter((tech) => !['mongodb', 'express.js', 'express js'].includes(tech.toLowerCase()))
      .slice(0, 5),
    'MongoDB',
    'Express.js',
  ] : [];

  return (
    <section id="projects" className="projects-section editorial-section">
      <div className="editorial-shell">
        <div className="section-marker"><span>02</span><span>Selected work</span></div>
        <div className="editorial-heading projects-heading">
          <h2>Made for people,<br />not <span className="projects-heading-em"><em>the portfolio.</em><svg className="projects-doodle hand-doodle" viewBox="0 0 198 13" fill="none" aria-hidden="true"><path d="M3 9c43-6 117-7 191-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></span></h2>
          <p>A handful of things I&apos;ve built while learning how the whole stack fits together. The useful bits are the small details.</p>
        </div>

        {featuredProject && (
          <article className="project-featured">
            <a className="project-featured-image" href={featuredProject.live} target="_blank" rel="noopener noreferrer" onClick={() => trackProjectClick('Featured project', featuredProject.title)}>
              <img src={featuredProject.image} alt={`${featuredProject.title} project preview`} loading="lazy" decoding="async" />
              <span>Featured project · 2026</span>
              <ArrowUpRight size={19} aria-hidden="true" />
            </a>
            <div className="project-featured-copy">
              <div><span className="project-featured-index">01 / CASE STUDY</span><h3>{featuredProject.title}</h3><p className="project-featured-deck">A better way to find an open pitch, without calling five places first.</p></div>
              <dl>
                <div><dt>The problem</dt><dd>Players had no quick way to compare futsal grounds or ask whether a slot was free.</dd></div>
                <div><dt>The approach</dt><dd>PlayArena brings Rawalpindi and Skardu venues, availability, and booking requests into one place.</dd></div>
                <div><dt>The result</dt><dd>Players can send a request online; ground admins can review it before confirming.</dd></div>
              </dl>
              <div className="project-featured-bottom">
                <span>{featuredTech.join(' / ')}</span>
                <a href={featuredProject.live} target="_blank" rel="noopener noreferrer" onClick={() => trackProjectClick('Featured live demo', featuredProject.title)}>Visit project <ArrowUpRight size={14} /></a>
              </div>
            </div>
          </article>
        )}

        <div className="projects-list" onPointerLeave={() => setPreview(null)}>
          {remainingProjects.map((project, index) => (
            <motion.article
              key={project.title}
              className="project-row"
              onPointerEnter={(event) => { if (event.pointerType === 'mouse') setPreview({ image: project.image, x: event.clientX, y: event.clientY }); }}
              onPointerMove={(event) => { if (event.pointerType === 'mouse') setPreview({ image: project.image, x: event.clientX, y: event.clientY }); }}
              onPointerLeave={() => setPreview(null)}
            >
              <span className="project-row-number">{String(index + 2).padStart(2, '0')}</span>
              <div className="project-row-main"><h3>{project.title}</h3><p>{project.description}</p></div>
              <span className="project-row-year">2025—26</span>
              <span className="project-row-stack">{project.tech.slice(0, 4).join(' / ')}</span>
              <div className="project-row-links">
                {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} source code`} onClick={() => trackProjectClick('Source code', project.title)}>Code</a>}
                {project.live && project.live !== '#' && <a href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} live demo`} onClick={() => trackProjectClick('Live demo', project.title)}><ExternalLink size={15} /></a>}
              </div>
            </motion.article>
          ))}
          {preview?.image && <div className="project-cursor-preview" style={{ left: preview.x + 20, top: preview.y + 20 }}><img src={preview.image} alt="" /></div>}
        </div>
      </div>
    </section>
  );
};

export default Projects;
        
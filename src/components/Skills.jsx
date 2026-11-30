import { motion } from 'framer-motion';
import { Code, Database, Monitor, Server, Wrench } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';
import './Skills.css';

const SkillItem = ({ skill }) => (
  <motion.div
    whileHover={{ y: -3 }}
    className="skill-item"
  >
    <div className="skill-item-icon">
      <img
        src={skill.icon}
        alt={skill.name}
        loading="lazy"
        decoding="async"
        onError={(event) => { event.currentTarget.hidden = true; }}
        className={`skill-icon-image ${skill.invert ? 'is-inverted' : ''}`}
      />
    </div>
    <span className="skill-item-name">{skill.name}</span>
    <span className="skill-item-arrow" aria-hidden="true">↗</span>
  </motion.div>
);

const skillGroups = [
  {
    key: 'languages',
    title: 'Programming languages',
    description: 'Syntax and core fundamentals',
    icon: Code,
    matches: ['javascript', 'c++', 'cpp'],
  },
  {
    key: 'frontend',
    title: 'Front-end',
    description: 'Interfaces and experiences',
    icon: Monitor,
    matches: ['html', 'css', 'javascript', 'tailwind', 'react', 'redux', 'material ui', 'Typescript'],
  },
  {
    key: 'backend',
    title: 'Back-end',
    description: 'APIs and application logic',
    icon: Server,
    matches: ['node', 'express', 'rest api', 'authentication', 'authorization', 'api integration', 'server-side'],
  },
  {
    key: 'database',
    title: 'Databases',
    description: 'Data models and storage',
    icon: Database,
    matches: ['mongodb', 'mongoose', 'supabase', 'appwrite', 'neon', 'mysql', 'postgresql', 'postgres', 'sql'],
    excludes: ['compass'],
  },
  {
    key: 'deployment',
    title: 'Deployment & hosting',
    description: 'Shipping and hosted services',
    icon: Server,
    matches: ['vercel', 'railway', 'render', 'netlify'],
  },
  {
    key: 'development-tools',
    title: 'Development tools',
    description: 'Everyday development workflow',
    icon: Wrench,
    matches: ['git', 'github', 'vscode', 'visual studio code', 'chatgpt', 'chrome', 'devtools', 'postman', 'ubuntu', 'compass', 'npm'],
  },
];

const organizeSkills = (categories) => {
  const allSkills = categories.flatMap((category) => category.skills || []);
  const used = new Set();

  return skillGroups.map((group) => ({
    ...group,
    skills: allSkills.filter((skill) => {
      const name = skill.name.toLowerCase();
      const matchesGroup = group.matches.some((match) => name.includes(match))
        && !(group.excludes || []).some((match) => name.includes(match));
      if (!matchesGroup || used.has(skill.name)) return false;
      used.add(skill.name);
      return true;
    }),
  })).map((group) => ({
    ...group,
    skills: group.skills.length ? group.skills : categories.find((category) => category.title.toLowerCase().includes(group.key))?.skills || [],
  }));
};

const Skills = () => {
  const { data: { skills: categories } } = usePortfolio();
  const organizedCategories = organizeSkills(categories);
  const totalSkills = organizedCategories.reduce((total, category) => total + category.skills.length, 0);

  return (
    <section id="skills" className="skills-section py-24 scroll-mt-0 relative overflow-hidden transition-colors duration-300">
      <div className="container mx-auto px-6 relative z-10">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-6xl mx-auto"
        >
          <div className="skills-heading">
            <div><span className="skills-kicker">Capabilities / Toolkit</span><h2 className="fluid-h2">Technical skills<span>.</span></h2></div>
            <p>A practical stack for building reliable, intuitive digital products from interface to database.</p>
            <span className="skills-category-count">{String(totalSkills).padStart(2, '0')} <span>technologies</span></span>
          </div>

          <div className="skills-grid">
            {organizedCategories.map((category, idx) => {
              const CategoryIcon = category.icon || Code;
              return (
                <motion.article
                  key={category.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="skill-category-card"
                >
                  <header className="skill-category-header">
                    <span className="skill-category-icon"><CategoryIcon size={20} /></span>
                    <div className="skill-category-heading">
                      <span className="skill-category-index">{String(idx + 1).padStart(2, '0')} / AREA</span>
                      <h3>{category.title}</h3>
                      <p>{category.description}</p>
                    </div>
                    <span className="skill-category-total">{String(category.skills.length).padStart(2, '0')}</span>
                  </header>
                  <div className="skill-category-divider" />
                  <div className="skill-items-grid">
                    {category.skills.map((skill, i) => <SkillItem key={`${skill.name}-${i}`} skill={skill} />)}
                  </div>
                  <footer className="skill-category-footer">
                    <span>{String(category.skills.length).padStart(2, '0')} skills in this area</span><span className="skill-category-footer-mark">✳</span>
                  </footer>
                </motion.article>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Skills;

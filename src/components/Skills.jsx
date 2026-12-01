import { usePortfolio } from '../context/usePortfolio';
import './Skills.css';

const Skills = () => {
  const { data: { skills: categories } } = usePortfolio();
  const skillNames = [...new Set(categories.flatMap((category) => (category.skills || []).map((skill) => skill.name)))];
  const skillsFor = (terms) => skillNames.filter((name) => terms.some((term) => name.toLowerCase().includes(term)));
  const groups = [
    { title: 'Daily drivers', skills: skillsFor(['react', 'javascript', 'node js', 'express', 'mongodb']) },
    { title: 'Comfortable with', skills: skillsFor(['tailwind', 'rest api', 'git', 'supabase', 'postgresql', 'mongoose', 'appwrite']) },
    { title: 'Currently learning', skills: skillsFor(['c++', 'server-side', 'authentication', 'authorization']) },
  ];

  return (
    <section id="skills" className="skills-section editorial-section">
      <div className="editorial-shell">
        <div className="section-marker"><span>03</span><span>Things I use</span></div>
        <div className="editorial-heading">
          <h2>A toolkit, not<br />a <em>personality.</em></h2>
          <p>Most days I move between the browser, the server, and the database. Here&apos;s where I&apos;m at with each.</p>
        </div>
        <div className="skills-columns">
          {groups.map((group) => (
            <article key={group.title} className="skills-column">
              <h3>{group.title}</h3>
              <p>{group.skills.join(', ') || 'A few things are still finding their place.'}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;

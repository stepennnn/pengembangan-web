import SkillCard from './SkillCard';

export default function Skills({ skillGroups }) {
  return (
    <section id="skills" className="page-section" aria-labelledby="skills-heading">
      <div className="section-heading">
        <span className="section-kicker">02 &middot; Kemampuan</span>
        <h2 id="skills-heading">Skills</h2>
      </div>

      <div className="skills-grid">
        {skillGroups.map((group) => (
          <SkillCard
            key={group.id}
            title={group.title}
            description={group.description}
            items={group.items}
          />
        ))}
      </div>
    </section>
  );
}

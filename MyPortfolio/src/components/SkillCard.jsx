export default function SkillCard({ title, description, items }) {
  return (
    <article className="skill-card">
      <h3 className="skill-card-title">{title}</h3>
      <p className="skill-card-desc">{description}</p>
      <div className="tag-list">
        {items.map((skill) => (
          <span key={skill} className="tag">
            {skill}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <div className="project-card-header">
        <span className="project-category">{project.category}</span>
      </div>

      <h3 className="project-title">{project.title}</h3>
      <p className="project-description">{project.description}</p>

      <div className="tag-list project-techs">
        {project.technologies.map((tech) => (
          <span key={tech} className="tag tag--sm">
            {tech}
          </span>
        ))}
      </div>

      <div className="project-card-footer">
        {project.link ? (
          <a href={project.link} className="project-link">
            {project.linkLabel || 'Lihat Proyek'}
            <span aria-hidden="true"> &rarr;</span>
          </a>
        ) : (
          <span className="project-status">Proyek Akademik &middot; Tanpa tautan publik</span>
        )}
      </div>
    </article>
  );
}

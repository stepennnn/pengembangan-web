import { useState } from 'react';
import ProjectCard from './ProjectCard';

export default function Projects({ projects, categories }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  return (
    <section id="projects" className="page-section" aria-labelledby="projects-heading">
      <div className="section-heading section-heading--row">
        <div>
          <span className="section-kicker">03 &middot; Portofolio</span>
          <h2 id="projects-heading">Projects</h2>
        </div>

        <div className="filter-group" role="group" aria-label="Filter kategori proyek">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`filter-btn ${selectedCategory === category ? 'is-active' : ''}`}
              aria-pressed={selectedCategory === category}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <p className="projects-count">
        Menampilkan <strong>{filteredProjects.length}</strong> dari {projects.length} proyek
        {selectedCategory !== 'All' ? ` pada kategori ${selectedCategory}` : ''}.
      </p>

      {filteredProjects.length > 0 ? (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>Belum ada proyek untuk kategori &ldquo;{selectedCategory}&rdquo;.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => handleCategoryChange('All')}
          >
            Tampilkan Semua Proyek
          </button>
        </div>
      )}
    </section>
  );
}

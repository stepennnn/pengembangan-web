export default function About({ profile }) {
  return (
    <section id="about" className="page-section" aria-labelledby="about-heading">
      <div className="section-heading">
        <span className="section-kicker">01 &middot; Tentang Saya</span>
        <h2 id="about-heading">About Me</h2>
      </div>

      <div className="about-grid">
        <div className="about-bio">
          {profile.aboutParagraphs.map((paragraph, index) => (
            <p key={index} className="body-text">
              {paragraph}
            </p>
          ))}

          <div className="identity-strip">
            <div className="identity-item">
              <span className="identity-label">Nama</span>
              <strong className="identity-value">{profile.name}</strong>
            </div>
            <div className="identity-item">
              <span className="identity-label">NIM</span>
              <strong className="identity-value">{profile.nim}</strong>
            </div>
            <div className="identity-item">
              <span className="identity-label">Program Studi</span>
              <strong className="identity-value">{profile.major}</strong>
            </div>
          </div>
        </div>

        <div className="about-side">
          <div className="info-block">
            <h3 className="block-title">Pendidikan</h3>
            <ul className="timeline-list">
              {profile.education.map((edu) => (
                <li key={edu.id} className="timeline-item">
                  <span className="timeline-period">{edu.period}</span>
                  <strong className="timeline-title">{edu.program}</strong>
                  <span className="timeline-sub">
                    {edu.institution} &middot; {edu.location}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="info-block">
            <h3 className="block-title">Minat Teknologi</h3>
            <div className="tag-list">
              {profile.interests.map((interest) => (
                <span key={interest} className="tag">
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

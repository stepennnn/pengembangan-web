import profilePhoto from '../assets/foto.jpg';

export default function Hero({ profile }) {
  return (
    <section id="home" className="hero-section">
      <div className="hero-content">
        <span className="eyebrow">
          {profile.major} &middot; NIM {profile.nim}
        </span>
        <h1 className="hero-title">{profile.name}</h1>
        <p className="hero-description">{profile.tagline}</p>
        <p className="hero-meta">
          {profile.university} &middot; {profile.location}
        </p>

        <div className="hero-actions">
          <a href="#projects" className="btn btn-primary">
            View Projects
          </a>
          <a href="#contact" className="btn btn-secondary">
            Contact Me
          </a>
        </div>
      </div>

      <div className="hero-avatar-wrap">
        <img
          src={profilePhoto}
          alt={`Foto profil ${profile.name}`}
          className="hero-avatar"
          width="168"
          height="168"
        />
      </div>
    </section>
  );
}

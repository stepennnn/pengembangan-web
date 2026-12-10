export default function Footer({ profile }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="footer-copy">
          &copy; {currentYear} {profile.name} ({profile.nim}) &middot; {profile.appName}
        </p>

        <div className="footer-links">
          {profile.socials.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

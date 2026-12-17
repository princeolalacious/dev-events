import Link from "next/link";

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-content">
      <Link href="/" className="footer-brand">
        DevEvent
      </Link>
      <nav aria-label="Footer navigation">
        <Link href="/events">Events</Link>
        <Link href="/create-event">Submit an event</Link>
      </nav>
      <p>
        Tech conference listings powered by the community-maintained{" "}
        <a href="https://confs.tech" target="_blank" rel="noreferrer">
          Confs.tech
        </a>{" "}
        dataset (
        <a
          href="https://github.com/tech-conferences/conference-data/blob/main/LICENSE.md"
          target="_blank"
          rel="noreferrer"
        >
          MIT-licensed
        </a>
        ).
      </p>
      <div className="footer-bottom">
        <small>DevEvent - discover and share tech events.</small>
        <a
          aria-label="Back to top"
          className="back-to-top"
          href="#top"
        >
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
          <span aria-hidden="true" className="back-to-top-tooltip">
            Back to top
          </span>
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;

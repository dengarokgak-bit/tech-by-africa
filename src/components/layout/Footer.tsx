import Link from "next/link";
import { Logo } from "../Logo";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Logo />
          <p>
            Connecting African technology talent with ideas, businesses
            and opportunities around the world.
          </p>
        </div>

        <div className="footer-column">
          <h3>Discover</h3>
          <Link href="#developers">Developers</Link>
          <Link href="#projects">Projects</Link>
          <Link href="#opportunities">Opportunities</Link>
        </div>

        <div className="footer-column">
          <h3>Community</h3>
          <Link href="#community">Tech community</Link>
          <Link href="/register">Join us</Link>
          <Link href="/login">Sign in</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 TECH BY AFRICA. All rights reserved.</span>
        <span>Built for African innovation. 🌍</span>
      </div>
    </footer>
  );
}

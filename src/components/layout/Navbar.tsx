"use client";

import Link from "next/link";
import { useState } from "react";
import { useTheme } from "../ThemeProvider";
import { Logo } from "../Logo";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="nav-container">
        <Logo priority onClick={closeMenu} />

        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <Link href="#developers" onClick={closeMenu}>Developers</Link>
          <Link href="#projects" onClick={closeMenu}>Projects</Link>
          <Link href="#opportunities" onClick={closeMenu}>Opportunities</Link>
          <Link href="#community" onClick={closeMenu}>Community</Link>

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title="Change appearance"
          >
            {theme === "dark" ? "☀ Light mode" : "☾ Dark mode"}
          </button>

          <Link href="/join" className="nav-cta" onClick={closeMenu}>
            Create profile <span>↗</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

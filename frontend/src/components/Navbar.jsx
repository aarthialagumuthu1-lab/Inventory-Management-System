import { useState } from "react";
import { Link } from "../utils/router";
import { useRouter } from "../utils/routerContext";
import { IconDashboard, IconMenu, IconPackage } from "./Icons";

export function Navbar() {
  const { path } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const isEmployee = path.startsWith("/employee");
  const isAdmin = path.startsWith("/admin");
  const isLanding = !isEmployee && !isAdmin;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-mark" onClick={() => setMenuOpen(false)}>
          <span className="brand-circle-badge">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" />
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
              <path d="M12 4V9M19.5 12H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <div className="brand-text">
            <span className="brand-name">Motobond</span>
            <span className="brand-sub">Industries</span>
          </div>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <IconMenu size={20} />
        </button>

        <nav className={`header-nav ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
          <div className="nav-section-links">
            <Link
              to="/"
              className={`nav-link ${isLanding ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              Overview
            </Link>
            <Link to="/#catalog" className="nav-link" onClick={() => setMenuOpen(false)}>
              Tape Catalog
            </Link>
            <Link to="/#industries" className="nav-link" onClick={() => setMenuOpen(false)}>
              Industries
            </Link>
            <Link to="/#capabilities" className="nav-link" onClick={() => setMenuOpen(false)}>
              Capabilities
            </Link>
            <Link to="/#enquiry" className="nav-link" onClick={() => setMenuOpen(false)}>
              Enquiry
            </Link>
          </div>

          <div className="nav-portal-actions">
            <Link
              to="/employee"
              className={`portal-pill employee ${isEmployee ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <IconPackage size={15} />
              <span>Employee Portal</span>
            </Link>
            <Link
              to="/admin"
              className={`portal-pill admin ${isAdmin ? "active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              <IconDashboard size={15} />
              <span>Admin Portal</span>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

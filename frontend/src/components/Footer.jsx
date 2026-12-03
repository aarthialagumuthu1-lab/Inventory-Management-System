import { Link } from "../utils/router";
import { IconPackage } from "./Icons";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-icon-badge">
            <IconPackage size={18} />
          </span>
          <div>
            <strong>Motobond Industries Pvt. Ltd.</strong>
            <p>Precision Automotive Adhesive Systems · ISO 9001 &amp; IATF 16949</p>
          </div>
        </div>

        <div className="footer-links">
          <Link to="/employee">Employee Operations Portal</Link>
          <Link to="/admin">Admin Control Portal</Link>
          <a href="/sitemap.xml" target="_blank" rel="noreferrer">
            Sitemap
          </a>
          <a href="/robots.txt" target="_blank" rel="noreferrer">
            Robots.txt
          </a>
          <span className="mono-num">Chakan Plant · Pune</span>
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useState } from "react";
import { api } from "../utils/api";
import { Link } from "../utils/router";
import { IconArrowRight, IconCheck, IconPackage, IconSearch, IconShield } from "../components/Icons";

export function LandingPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [liveTotals, setLiveTotals] = useState({ totalProducts: 207, totalAvailableLength: 93872 });

  const [enquiryForm, setEnquiryForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    tapeCategory: "Double-Sided Acrylic Foam",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [enquiryStatus, setEnquiryStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    api
      .getDashboard()
      .then((d) => {
        if (d && d.totalProducts) {
          setLiveTotals({
            totalProducts: d.totalProducts,
            totalAvailableLength: d.totalAvailableLength || 0,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      Promise.all([
        api.getProducts({ limit: 9, category: selectedCategory, search: searchTerm }),
        api.getCategories(),
      ])
        .then(([prodRes, catRes]) => {
          if (!active) return;
          setProducts(prodRes.products || []);
          setCategories(catRes || []);
          setCatalogError("");
        })
        .catch((err) => {
          if (active) setCatalogError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, searchTerm]);

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryStatus({ type: "", text: "" });
    setSubmitting(true);
    try {
      const res = await api.submitEnquiry(enquiryForm);
      setEnquiryStatus({ type: "success", text: res.message });
      setEnquiryForm({
        companyName: "",
        contactName: "",
        email: "",
        phone: "",
        tapeCategory: "Double-Sided Acrylic Foam",
        message: "",
      });
    } catch (err) {
      setEnquiryStatus({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container landing-main">
      {/* Hero Section */}
      <section id="overview" className="hero-grid">
        <div className="hero-copy">
          <div className="eyebrow-pill glass-surface prismatic-border">
            <span className="dot" />
            <span>IATF 16949 Certified · Tier 1 &amp; Tier 2 OEM Partner</span>
          </div>

          <h1 className="hero-title">
            Precision Adhesive Systems for{" "}
            <span className="gradient-text">Next-Gen Automotive Lines</span>
          </h1>

          <p className="hero-lead">
            Engineered acrylic foams, EV battery dielectric films, and custom-slit NVH tapes
            delivered with sub-millimetre tolerance and real-time roll telemetry across{" "}
            {liveTotals.totalProducts} active OEM SKUs.
          </p>

          <div className="hero-cta-row">
            <Link to="/#enquiry" className="btn btn-primary">
              <span>Request OEM Quote</span>
              <IconArrowRight size={16} />
            </Link>
            <Link to="/#catalog" className="btn btn-glass">
              <IconPackage size={17} />
              <span>Explore Tape Catalog</span>
            </Link>
          </div>

          <div className="hero-stats-grid">
            <div className="hero-stat-card glass-surface prismatic-border">
              <strong className="tabular-nums">{liveTotals.totalProducts}</strong>
              <span>Active OEM SKUs</span>
            </div>
            <div className="hero-stat-card glass-surface prismatic-border">
              <strong className="tabular-nums">
                {Math.round(liveTotals.totalAvailableLength).toLocaleString("en-IN")}m
              </strong>
              <span>Ready-to-Slit Stock</span>
            </div>
            <div className="hero-stat-card glass-surface prismatic-border">
              <strong className="tabular-nums">±0.15mm</strong>
              <span>Slitting Tolerance</span>
            </div>
          </div>
        </div>

        {/* Floating 3D-style Glassmorphic Roll Telemetry HUD Card */}
        <div className="hud-wrapper">
          <div aria-hidden="true" className="hud-glow" />
          <article className="hud-card glass-surface prismatic-border">
            <header className="hud-header">
              <div className="hud-title-group">
                <span className="hud-icon-box">
                  <IconPackage size={19} />
                </span>
                <div>
                  <h2>Live Slitting Telemetry</h2>
                  <p>Chakan Plant · Line 03</p>
                </div>
              </div>
              <span className="status-pill-success">
                <span className="dot" />
                <span>Returned to Shelf</span>
              </span>
            </header>

            <div className="hud-ring-box">
              <div className="ring-wrap">
                <svg className="ring-svg" viewBox="0 0 100 100" aria-hidden="true">
                  <defs>
                    <linearGradient id="telemetryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1D4ED8" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="40" stroke="#CCDBF3" strokeWidth="9" fill="none" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="url(#telemetryGrad)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray="251.2"
                    strokeDashoffset="87.9"
                  />
                </svg>
                <div className="ring-center">
                  <strong>65.0m</strong>
                  <span>Remaining</span>
                </div>
              </div>

              <div className="hud-seq">
                <span className="hud-roll-code">RL-DAF-001</span>
                <p className="hud-roll-name">Motobond Pro Acrylic Foam 19mm</p>
                <div className="hud-chips">
                  <span className="chip-base">100.0m</span>
                  <span>→</span>
                  <span className="chip-cut">Cut 35.0m</span>
                  <span>→</span>
                  <span className="chip-rem">65.0m</span>
                </div>
              </div>
            </div>

            <footer className="hud-footer">
              <span className="hud-rack">Zone A-R1 · Batch #B26-100</span>
              <Link to="/employee" className="hud-link">
                <span>Open Slitting Console</span>
                <IconArrowRight size={14} />
              </Link>
            </footer>
          </article>
        </div>
      </section>

      {/* Industries & Capabilities Bento Section */}
      <section id="capabilities" className="section-block">
        <div id="industries" className="section-head-split">
          <div>
            <p className="section-kicker">Industries &amp; Capabilities</p>
            <h2>Engineered for High-Stress OEM Assembly</h2>
          </div>
          <p className="section-head-desc">
            Precision die-cutting, cleanroom slitting, and batch-traceable roll logistics tailored
            for EV powertrains, body-in-white, and paint shops.
          </p>
        </div>

        {/* Vehicle Bonding Blueprint Strip */}
        <div className="blueprint-strip glass-surface prismatic-border">
          <div className="blueprint-svg-box">
            <svg
              width="320"
              height="120"
              viewBox="0 0 320 120"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-label="Automotive chassis and tire bonding schematic"
            >
              <path
                d="M30 84H20C15 84 13 79 15 74L23 55C26 48 36 44 48 42L88 22C104 14 130 12 168 12C206 12 234 22 256 41L290 48C299 51 304 58 304 68V77C304 82 299 84 292 84H274"
                stroke="#0B1324"
              />
              <path d="M102 84H218" stroke="#0B1324" />
              <path d="M98 42L120 22H196L224 42H98Z" stroke="#3525CD" strokeOpacity="0.7" />
              <circle cx="74" cy="84" r="22" stroke="#0B1324" strokeWidth="2.2" />
              <circle cx="74" cy="84" r="14" strokeDasharray="4 3" stroke="#3525CD" />
              <circle cx="74" cy="84" r="6" stroke="#3525CD" />
              <circle cx="246" cy="84" r="22" stroke="#0B1324" strokeWidth="2.2" />
              <circle cx="246" cy="84" r="14" strokeDasharray="4 3" stroke="#3525CD" />
              <circle cx="246" cy="84" r="6" stroke="#3525CD" />
              <circle cx="158" cy="64" r="4.5" fill="#38BDF8" stroke="none" />
              <circle cx="158" cy="22" r="4.5" fill="#F59E0B" stroke="none" />
              <circle cx="74" cy="56" r="4.5" fill="#4F46E5" stroke="none" />
            </svg>
          </div>
          <div className="blueprint-copy">
            <div className="blueprint-meta">
              <span className="section-kicker">Vehicle Bonding Map</span>
              <span className="pill-soft">4 Critical OEM Zones</span>
            </div>
            <h3>From Wheel-Arch NVH to Underbody EV Battery Packs</h3>
            <p>
              Motobond tapes bond wheel-well acoustic liners, seal tire-sensor housings, isolate
              800V battery modules, and mask two-tone body-in-white paint lines across Tier 1 &amp;
              Tier 2 suppliers.
            </p>
          </div>
        </div>

        {/* Asymmetric 12-Col Bento Grid */}
        <div className="bento-12">
          <article className="col-span-7 bento-card glass-surface prismatic-border">
            <div className="bento-glow glow-cyan" />
            <div className="bento-top">
              <div className="bento-icon">
                <IconShield size={20} />
              </div>
              <div className="spec-pills">
                <span className="mono-pill">4.2 kV/mil</span>
                <span className="mono-pill neutral">UL94 V-0</span>
              </div>
            </div>
            <div>
              <h3>EV Battery Dielectric Films</h3>
              <p>
                High-voltage polyimide, PET, and thermal-barrier insulation tapes engineered for
                cell-to-pack thermal runaway isolation and busbar wrapping.
              </p>
            </div>
          </article>

          <article className="col-span-5 bento-card glass-surface prismatic-border">
            <div className="bento-glow glow-indigo" />
            <div className="bento-top">
              <div className="bento-icon">
                <IconPackage size={20} />
              </div>
              <span className="mono-pill">Class C/D NVH</span>
            </div>
            <div>
              <h3>Wire Harness NVH</h3>
              <p>
                PET fleece and woven cloth abrasion tapes eliminating cabin rattle and chafing
                across engine-bay and cockpit looms.
              </p>
            </div>
          </article>

          <article className="col-span-5 bento-card glass-surface prismatic-border">
            <div className="bento-glow glow-orchid" />
            <div className="bento-top">
              <div className="bento-icon">
                <IconCheck size={20} />
              </div>
              <span className="mono-pill">1,450 N/m Peel</span>
            </div>
            <div>
              <h3>Exterior Trim Bonding</h3>
              <p>
                Viscoelastic acrylic foam cores absorbing differential thermal expansion on rocker
                panels, emblems, and aerodynamic spoilers.
              </p>
            </div>
          </article>

          <article className="col-span-7 bento-card glass-surface prismatic-border">
            <div className="bento-glow glow-amber" />
            <div className="bento-top">
              <div className="bento-icon warn">
                <IconPackage size={20} />
              </div>
              <div className="spec-pills">
                <span className="mono-pill warn">180°C Bake</span>
                <span className="mono-pill neutral">Zero Residue</span>
              </div>
            </div>
            <div>
              <h3>High-Temp Paint Masking</h3>
              <p>
                Razor-sharp fine-line vinyl and crepe masking systems engineered for two-tone EV
                roof lines and multi-cycle oven curing.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Live Tape Catalog */}
      <section id="catalog" className="section-block">
        <div className="section-head-split">
          <div>
            <p className="section-kicker">Live Warehouse Feed</p>
            <h2>Live Tape Catalog</h2>
          </div>
          <span className="pill-soft tabular-nums">
            Showing <strong>{products.length}</strong> featured of{" "}
            <strong>{liveTotals.totalProducts}</strong> SKUs
          </span>
        </div>

        <div className="catalog-controls glass-surface prismatic-border">
          <div className="search-pill-box">
            <IconSearch size={17} />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search SKU (e.g. MB-DAF-001) or adhesive type..."
              aria-label="Search tape products"
            />
          </div>

          <div className="category-pills" role="tablist" aria-label="Tape categories">
            <button
              type="button"
              className={`cat-pill ${selectedCategory === "All" ? "active" : ""}`}
              onClick={() => setSelectedCategory("All")}
            >
              All SKUs ({liveTotals.totalProducts})
            </button>
            {categories.slice(0, 6).map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`cat-pill ${selectedCategory === cat.name ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {catalogError && <div className="alert-banner error">{catalogError}</div>}

        {loading ? (
          <div className="catalog-grid">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="skeleton" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="portal-panel">
            <p className="muted">No matching tape products found for your search filter.</p>
          </div>
        ) : (
          <div className="catalog-grid">
            {products.map((product) => {
              const targetMax = Math.max(
                product.standardRollLength * (product.minStockLevel || 5) * 1.6,
                product.totalAvailableLength || 100
              );
              const pct = Math.min(
                100,
                Math.round(((product.totalAvailableLength || 0) / targetMax) * 100)
              );

              return (
                <article
                  key={product._id}
                  className="sku-bento-card glass-surface prismatic-border"
                >
                  <header className="sku-head">
                    <div>
                      <span className="sku-code-mono">{product.sku}</span>
                      <h3>{product.name}</h3>
                    </div>
                    <span
                      className={`status-badge ${
                        product.availableRolls === 0
                          ? "danger"
                          : product.isLowStock
                          ? "warn"
                          : "ok"
                      }`}
                    >
                      {product.availableRolls === 0
                        ? "Out of Stock"
                        : product.isLowStock
                        ? "Low Stock"
                        : "In Stock"}
                    </span>
                  </header>

                  <div className="sku-mid">
                    <div className="sku-meta-line">
                      <span>{product.category}</span>
                      <span className="mono-num">
                        {product.width}mm · {product.thickness}mm
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${product.isLowStock ? "warn" : ""}`}
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                  </div>

                  <footer className="sku-foot">
                    <span className="sku-foot-stock tabular-nums">
                      {product.availableRolls} Rolls · {product.totalAvailableLength}m
                    </span>
                    <Link
                      to="/#enquiry"
                      className="quote-pill-link"
                      onClick={() =>
                        setEnquiryForm((prev) => ({
                          ...prev,
                          tapeCategory: product.category,
                        }))
                      }
                    >
                      Quote SKU
                    </Link>
                  </footer>
                </article>
              );
            })}
          </div>
        )}

        <div style={{ textAlign: "center" }}>
          <Link to="/employee" className="btn btn-primary">
            <span>Inspect All {liveTotals.totalProducts} SKUs &amp; Individual Rolls</span>
            <IconArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Split-Layout B2B Enquiry Console */}
      <section id="enquiry" className="enquiry-split">
        <div className="enquiry-gradient-card">
          <div>
            <span className="enquiry-kicker">OEM Procurement Desk</span>
            <h2>Schedule a Custom Slitting &amp; PPAP Sample Run</h2>
            <p>
              Send your CAD width tolerances, substrate specs, and monthly line volume. Our
              adhesive engineers respond within 4 business hours.
            </p>
          </div>

          <div className="enquiry-highlights">
            <div>Chakan MIDC Phase II, Pune · Sanand EV Hub</div>
            <div>IMDS &amp; RoHS Compliance Certificates Included</div>
            <div>supply@motobond-industries.example.com · +91 20 6712 4900</div>
          </div>
        </div>

        <form className="enquiry-form-card glass-surface prismatic-border" onSubmit={handleEnquirySubmit}>
          <div className="field-group">
            <label htmlFor="eqCompany">OEM / Tier-1 Company Name *</label>
            <input
              id="eqCompany"
              type="text"
              required
              value={enquiryForm.companyName}
              onChange={(e) => setEnquiryForm({ ...enquiryForm, companyName: e.target.value })}
              placeholder="e.g. Bharat Forge EV Systems"
            />
          </div>

          <div className="field-group">
            <label htmlFor="eqContact">Contact Person *</label>
            <input
              id="eqContact"
              type="text"
              required
              value={enquiryForm.contactName}
              onChange={(e) => setEnquiryForm({ ...enquiryForm, contactName: e.target.value })}
              placeholder="Full name"
            />
          </div>

          <div className="field-group">
            <label htmlFor="eqEmail">Work Email *</label>
            <input
              id="eqEmail"
              type="email"
              required
              value={enquiryForm.email}
              onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
              placeholder="sourcing@company.com"
            />
          </div>

          <div className="field-group">
            <label htmlFor="eqCategory">Primary Tape Category</label>
            <select
              id="eqCategory"
              value={enquiryForm.tapeCategory}
              onChange={(e) => setEnquiryForm({ ...enquiryForm, tapeCategory: e.target.value })}
            >
              <option value="Double-Sided Acrylic Foam">Double-Sided Acrylic Foam</option>
              <option value="PVC Wire Harness Tape">PVC Wire Harness Tape</option>
              <option value="Cloth & Fleece Harness Tape">Cloth &amp; Fleece Harness Tape</option>
              <option value="High-Temp Masking Tape">High-Temp Masking Tape</option>
              <option value="Transfer Adhesive Tape">Transfer Adhesive Tape</option>
              <option value="Foam Gasket & NVH Tape">Foam Gasket &amp; NVH Tape</option>
              <option value="Aluminum Foil Heat-Shield Tape">Aluminum Foil Heat-Shield Tape</option>
              <option value="PET & Kapton Electrical Tape">PET &amp; Kapton Electrical Tape</option>
              <option value="BOPP Branding & Carton Tape">BOPP Branding &amp; Carton Tape</option>
              <option value="Surface Protection Film">Surface Protection Film</option>
            </select>
          </div>

          <div className="field-group span-2">
            <label htmlFor="eqNotes">Slitting Width, Volume &amp; Substrate Notes *</label>
            <textarea
              id="eqNotes"
              rows={3}
              required
              value={enquiryForm.message}
              onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
              placeholder="Specify slit width (mm), roll length, monthly metre demand, and target peel strength..."
            />
          </div>

          {enquiryStatus.text && (
            <div className={`alert-banner ${enquiryStatus.type} span-2`}>
              {enquiryStatus.text}
            </div>
          )}

          <div className="span-2" style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <span>{submitting ? "Submitting Enquiry..." : "Submit OEM Enquiry"}</span>
              <IconArrowRight size={16} />
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

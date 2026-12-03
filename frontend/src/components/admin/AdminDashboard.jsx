import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import { IconAlert, IconArrowRight, IconDashboard, IconPackage, IconShield, IconTruck } from "../Icons";

export function AdminDashboard({ onNavigateTab, onRestockProduct, refreshKey = 0 }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .getDashboard()
      .then((res) => {
        if (active) {
          setData(res);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (loading) {
    return (
      <div className="portal-panel">
        <p className="muted">Loading Motobond Admin Dashboard metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="portal-panel">
        <div className="alert-banner error">{error}</div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="admin-dashboard-stack">
      {/* 6 Airy Bento KPI Cards */}
      <section className="kpi-grid" aria-label="Inventory key performance indicators">
        <article className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Total Active Products</span>
            <IconPackage size={18} />
          </div>
          <strong className="kpi-value tabular-nums">{data.totalProducts}</strong>
          <span className="kpi-sub text-success">{data.inactiveProducts} deactivated SKUs</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Available Rolls</span>
            <IconDashboard size={18} />
          </div>
          <strong className="kpi-value tabular-nums">
            {data.totalAvailableRolls.toLocaleString("en-IN")}
          </strong>
          <span className="kpi-sub">{data.damagedRollsCount} damaged/unusable excluded</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-card-top">
            <span className="kpi-label">Total Metres</span>
            <IconShield size={18} />
          </div>
          <strong className="kpi-value tabular-nums">
            {data.totalAvailableLength.toLocaleString("en-IN")}m
          </strong>
          <span className="kpi-sub">Slit-ready linear stock</span>
        </article>

        {/* Signature Deep-Indigo-to-Cobalt Gradient Flagship Card */}
        <article className="kpi-card flagship">
          <div className="kpi-card-top">
            <span className="kpi-label">Total Inventory Value in ₹</span>
            <IconDashboard size={18} />
          </div>
          <strong className="kpi-value tabular-nums">
            ₹{Math.round(data.totalInventoryValue).toLocaleString("en-IN")}
          </strong>
          <span className="kpi-sub">Live prorated shelf valuation</span>
        </article>

        <article className="kpi-card clickable" onClick={() => onNavigateTab("alerts")}>
          <div className="kpi-card-top" style={{ color: "var(--warning)" }}>
            <span className="kpi-label">Low-Stock Alerts</span>
            <IconAlert size={18} />
          </div>
          <strong className="kpi-value tabular-nums text-warning">{data.lowStockCount} SKUs</strong>
          <span className="kpi-sub">Below minimum threshold → View Radar</span>
        </article>

        <article className="kpi-card clickable" onClick={() => onNavigateTab("vendors")}>
          <div className="kpi-card-top">
            <span className="kpi-label">Active Vendors</span>
            <IconTruck size={18} />
          </div>
          <strong className="kpi-value tabular-nums">{data.totalVendors}</strong>
          <span className="kpi-sub">Multi-vendor purchase tracking →</span>
        </article>
      </section>

      {/* Low-Stock Radar + Recent Stock Movements */}
      <div className="dashboard-two-col">
        <section className="portal-panel">
          <div className="panel-header">
            <div>
              <h2>Low-Stock Alert Radar</h2>
              <p>SKUs falling below configured minimum roll buffer</p>
            </div>
            <span className="status-badge warn">Action Required ({data.lowStockCount})</span>
          </div>

          {data.lowStockProducts.length === 0 ? (
            <div className="alert-banner success">
              All active tape products are above their minimum stock thresholds.
            </div>
          ) : (
            <div className="alert-list">
              {data.lowStockProducts.slice(0, 5).map((item) => (
                <div key={item._id} className="alert-row">
                  <div>
                    <span className="mono-code">{item.sku}</span>
                    <div className="cell-title" style={{ marginTop: 2 }}>
                      {item.name}
                    </div>
                    <span
                      className={`mono-num ${
                        item.availableRolls === 0 ? "text-danger" : "text-warning"
                      }`}
                      style={{ fontSize: 12.5, fontWeight: 600 }}
                    >
                      {item.availableRolls} rolls ({item.totalAvailableLength}m) left · Min:{" "}
                      {item.minStockLevel} rolls
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-sm btn-restock"
                    onClick={() => onRestockProduct(item._id)}
                  >
                    Restock
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="portal-panel">
          <div className="panel-header">
            <div>
              <h2>Recent Stock Movements</h2>
              <p>Live shop-floor slitting &amp; receipt feed</p>
            </div>
            <button
              type="button"
              className="btn-sm btn-outline"
              onClick={() => onNavigateTab("history")}
            >
              <span>History</span>
              <IconArrowRight size={13} />
            </button>
          </div>

          <div className="movement-feed">
            {data.recentMovements.slice(0, 6).map((tx) => (
              <div key={tx._id} className="movement-item">
                <div className="movement-left">
                  <span
                    className={`dot-indicator ${
                      tx.type === "RECEIPT" ? "receipt" : tx.type === "CUT" ? "cut" : "adj"
                    }`}
                  />
                  <div>
                    <div className="cell-title">
                      {tx.product ? tx.product.name : "Product"}
                    </div>
                    <div className="cell-sub">
                      {tx.reason} ·{" "}
                      {new Date(tx.createdAt).toLocaleString("en-IN", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </div>
                  </div>
                </div>
                <strong
                  className={`mono-num ${
                    tx.lengthDelta >= 0 ? "text-success" : "text-danger"
                  }`}
                >
                  {tx.lengthDelta >= 0 ? `+${tx.lengthDelta}m` : `${tx.lengthDelta}m`}
                </strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Category Breakdown */}
      <section className="portal-panel">
        <div className="panel-header">
          <div>
            <h2>Category Breakdown</h2>
            <p>Active SKUs, available rolls, and total metres across product families</p>
          </div>
          <span className="mono-pill">
            {data.totalProducts} SKUs · {data.totalAvailableLength.toLocaleString("en-IN")}m
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Active SKUs</th>
                <th>Available Rolls</th>
                <th className="text-right">Total Metres</th>
              </tr>
            </thead>
            <tbody>
              {data.categorySummary.map((cat) => (
                <tr key={cat.category}>
                  <td>
                    <strong>{cat.category}</strong>
                  </td>
                  <td className="mono-num tabular-nums">{cat.productCount}</td>
                  <td className="mono-num tabular-nums">
                    {cat.availableRolls.toLocaleString("en-IN")}
                  </td>
                  <td className="text-right mono-code tabular-nums">
                    {cat.totalLength.toLocaleString("en-IN")}m
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

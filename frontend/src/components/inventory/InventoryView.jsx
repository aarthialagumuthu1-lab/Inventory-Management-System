import { useEffect, useState, useCallback } from "react";
import { api } from "../../utils/api";
import { IconAlert, IconScissors, IconSearch } from "../Icons";

export function InventoryView({ onQuickCut, refreshKey = 0 }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Roll inspection modal state
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [damageTarget, setDamageTarget] = useState(null);
  const [damageAction, setDamageAction] = useState("DAMAGED");
  const [damageReason, setDamageReason] = useState("");
  const [adjusting, setAdjusting] = useState(false);
  const [modalNotice, setModalNotice] = useState({ type: "", text: "" });

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getProducts({
        search,
        category,
        lowStockOnly: lowStockOnly ? "true" : "false",
        page,
        limit: 25,
      });
      setProducts(res.products || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, lowStockOnly, page]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 180);
    return () => clearTimeout(t);
  }, [loadProducts, refreshKey]);

  const openRollsModal = async (productId) => {
    setDetailLoading(true);
    setModalNotice({ type: "", text: "" });
    setDamageTarget(null);
    try {
      const detail = await api.getProductById(productId);
      setSelectedDetail(detail);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleMarkDamaged = async (e) => {
    e.preventDefault();
    if (!damageTarget) return;
    setAdjusting(true);
    setModalNotice({ type: "", text: "" });
    try {
      const res = await api.adjustRoll(damageTarget._id, {
        action: damageAction,
        reason: damageReason,
        performedBy: "Warehouse Staff",
      });
      setModalNotice({ type: "success", text: res.message });
      setDamageTarget(null);
      setDamageReason("");
      await openRollsModal(selectedDetail.product._id);
      await loadProducts();
    } catch (err) {
      setModalNotice({ type: "error", text: err.message });
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <div className="portal-panel">
      <div className="panel-header">
        <div>
          <h2>Inventory View</h2>
          <p>
            Showing <strong>{total}</strong> active tape products with real-time roll counts and
            remaining lengths in metres.
          </p>
        </div>
      </div>

      <div className="toolbar-row">
        <div className="search-input-wrap">
          <IconSearch size={17} />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name, SKU, or brand..."
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by tape category"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name} ({c.count})
            </option>
          ))}
        </select>

        <label className="checkbox-toggle">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => {
              setLowStockOnly(e.target.checked);
              setPage(1);
            }}
          />
          <span>Low-stock only</span>
        </label>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name &amp; Specs</th>
              <th>Category</th>
              <th>Available Rolls</th>
              <th>Total Length</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="table-empty">
                  Loading inventory records...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="table-empty">
                  No tape products match your search criteria.
                </td>
              </tr>
            ) : (
              products.map((prod) => (
                <tr key={prod._id}>
                  <td>
                    <span className="mono-code">{prod.sku}</span>
                  </td>
                  <td>
                    <div className="cell-title">{prod.name}</div>
                    <div className="cell-sub">
                      {prod.brand} · {prod.width}mm × {prod.thickness}mm · Std {prod.standardRollLength}m
                    </div>
                  </td>
                  <td>{prod.category}</td>
                  <td>
                    <strong>{prod.availableRolls}</strong>{" "}
                    <span className="muted">/ min {prod.minStockLevel}</span>
                  </td>
                  <td>
                    <strong className="mono-num">{prod.totalAvailableLength} m</strong>
                  </td>
                  <td>
                    {prod.availableRolls === 0 ? (
                      <span className="status-badge danger">Out of Stock</span>
                    ) : prod.isLowStock ? (
                      <span className="status-badge warn">Low Stock</span>
                    ) : (
                      <span className="status-badge ok">In Stock</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="action-btn-group">
                      <button
                        type="button"
                        className="btn-sm btn-outline"
                        onClick={() => openRollsModal(prod._id)}
                      >
                        View Rolls
                      </button>
                      {onQuickCut && prod.availableRolls > 0 && (
                        <button
                          type="button"
                          className="btn-sm btn-accent"
                          onClick={() => onQuickCut(prod)}
                        >
                          <IconScissors size={14} />
                          <span>Cut</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination-bar">
          <button
            type="button"
            className="btn-sm btn-outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} products)
          </span>
          <button
            type="button"
            className="btn-sm btn-outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* Individual Roll Drawer / Modal */}
      {(selectedDetail || detailLoading) && (
        <div className="modal-backdrop" onClick={() => setSelectedDetail(null)}>
          <div className="modal-card large" onClick={(e) => e.stopPropagation()}>
            {detailLoading ? (
              <p>Loading roll details...</p>
            ) : (
              <>
                <div className="modal-header">
                  <div>
                    <span className="mono-code">{selectedDetail.product.sku}</span>
                    <h3>{selectedDetail.product.name}</h3>
                    <p className="muted">
                      Available Rolls: <strong>{selectedDetail.product.availableRolls}</strong> ·
                      Total Available Length:{" "}
                      <strong>{selectedDetail.product.totalAvailableLength} m</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    className="modal-close"
                    onClick={() => setSelectedDetail(null)}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                {modalNotice.text && (
                  <div className={`alert-banner ${modalNotice.type}`}>{modalNotice.text}</div>
                )}

                {damageTarget && (
                  <form className="inline-damage-form" onSubmit={handleMarkDamaged}>
                    <div className="damage-form-head">
                      <IconAlert size={18} />
                      <strong>
                        Exclude Roll <span className="mono-code">{damageTarget.rollId}</span> (
                        {damageTarget.remainingLength}m remaining) from Available Inventory
                      </strong>
                    </div>
                    <div className="form-row-2">
                      <label>
                        <span>Classification</span>
                        <select
                          value={damageAction}
                          onChange={(e) => setDamageAction(e.target.value)}
                        >
                          <option value="DAMAGED">Damaged</option>
                          <option value="UNUSABLE">Unusable</option>
                        </select>
                      </label>
                      <label>
                        <span>Reason / Inspection Note *</span>
                        <input
                          type="text"
                          required
                          value={damageReason}
                          onChange={(e) => setDamageReason(e.target.value)}
                          placeholder="e.g. Adhesive dried out / edge crushed"
                        />
                      </label>
                    </div>
                    <div className="action-btn-group">
                      <button type="submit" className="btn-sm btn-danger" disabled={adjusting}>
                        {adjusting ? "Updating..." : "Confirm Exclude Roll"}
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-outline"
                        onClick={() => setDamageTarget(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="table-wrap modal-table">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Roll ID</th>
                        <th>Vendor</th>
                        <th>Remaining / Original</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedDetail.rolls.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="table-empty">
                            No rolls recorded for this product yet.
                          </td>
                        </tr>
                      ) : (
                        selectedDetail.rolls.map((roll) => {
                          const pct =
                            roll.originalLength > 0
                              ? Math.round((roll.remainingLength / roll.originalLength) * 100)
                              : 0;
                          return (
                            <tr key={roll._id}>
                              <td>
                                <span className="mono-code">{roll.rollId}</span>
                                <div className="cell-sub">{roll.batchNumber || "—"}</div>
                              </td>
                              <td>{roll.vendor ? roll.vendor.name : "—"}</td>
                              <td>
                                <div className="roll-length-cell">
                                  <strong className="mono-num">
                                    {roll.remainingLength}m / {roll.originalLength}m
                                  </strong>
                                  <div className="bar-track" style={{ marginTop: 6 }}>
                                    <div
                                      className={`bar-fill ${pct < 35 ? "warn" : ""}`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              <td>{roll.location || "—"}</td>
                              <td>
                                <span
                                  className={`status-badge ${
                                    roll.status === "Available"
                                      ? "ok"
                                      : roll.status === "Depleted"
                                      ? "neutral"
                                      : "danger"
                                  }`}
                                >
                                  {roll.status}
                                </span>
                                {roll.damageReason && (
                                  <div className="cell-sub">{roll.damageReason}</div>
                                )}
                              </td>
                              <td className="text-right">
                                {roll.status === "Available" && roll.remainingLength > 0 ? (
                                  <div className="action-btn-group">
                                    {onQuickCut && (
                                      <button
                                        type="button"
                                        className="btn-sm btn-accent"
                                        onClick={() => {
                                          setSelectedDetail(null);
                                          onQuickCut(selectedDetail.product, roll);
                                        }}
                                      >
                                        Cut
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      className="btn-sm btn-outline-danger"
                                      onClick={() => {
                                        setDamageTarget(roll);
                                        setDamageReason("");
                                      }}
                                    >
                                      Mark Damaged
                                    </button>
                                  </div>
                                ) : (
                                  <span className="muted">Excluded</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

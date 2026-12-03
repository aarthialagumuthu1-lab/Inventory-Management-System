import { useCallback, useEffect, useState } from "react";
import { api } from "../../utils/api";
import { IconPlusCircle, IconSearch } from "../Icons";

const EMPTY_PRODUCT = {
  name: "",
  sku: "",
  category: "Double-Sided Acrylic Foam",
  width: 19,
  thickness: 1.1,
  brand: "Motobond Pro",
  standardRollLength: 50,
  purchasePrice: 800,
  sellingPrice: 1050,
  minStockLevel: 5,
  application: "",
  description: "",
};

const CATEGORIES = [
  "Double-Sided Acrylic Foam",
  "PVC Wire Harness Tape",
  "Cloth & Fleece Harness Tape",
  "High-Temp Masking Tape",
  "Transfer Adhesive Tape",
  "Foam Gasket & NVH Tape",
  "Aluminum Foil Heat-Shield Tape",
  "PET & Kapton Electrical Tape",
  "BOPP Branding & Carton Tape",
  "Surface Protection Film",
];

export function ProductManagement({ onChanged }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [includeInactive, setIncludeInactive] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getProducts({
        search,
        category,
        includeInactive: includeInactive ? "true" : "false",
        page,
        limit: 25,
      });
      setProducts(res.products || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [search, category, includeInactive, page]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 180);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setModalOpen(true);
    setNotice({ type: "", text: "" });
  };

  const openEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name,
      sku: prod.sku,
      category: prod.category,
      width: prod.width,
      thickness: prod.thickness,
      brand: prod.brand,
      standardRollLength: prod.standardRollLength,
      purchasePrice: prod.purchasePrice,
      sellingPrice: prod.sellingPrice,
      minStockLevel: prod.minStockLevel,
      application: prod.application || "",
      description: prod.description || "",
    });
    setModalOpen(true);
    setNotice({ type: "", text: "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: "", text: "" });
    try {
      const payload = {
        ...form,
        width: Number(form.width),
        thickness: Number(form.thickness),
        standardRollLength: Number(form.standardRollLength),
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Number(form.sellingPrice),
        minStockLevel: Number(form.minStockLevel),
      };
      if (editingId) {
        await api.updateProduct(editingId, payload);
        setNotice({ type: "success", text: `Updated product ${payload.sku}` });
      } else {
        await api.createProduct(payload);
        setNotice({ type: "success", text: `Added new product ${payload.sku}` });
      }
      setModalOpen(false);
      await loadProducts();
      if (onChanged) onChanged();
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (prod) => {
    try {
      await api.setProductStatus(prod._id, !prod.isActive);
      setNotice({
        type: "success",
        text: `${prod.sku} ${prod.isActive ? "deactivated" : "reactivated"}.`,
      });
      await loadProducts();
      if (onChanged) onChanged();
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  return (
    <div className="portal-panel">
      <div className="panel-header">
        <div>
          <h2>Product Management</h2>
          <p>
            Add, edit, price, configure minimum stock thresholds, and deactivate/reactivate{" "}
            <strong>{total}</strong> adhesive tape SKUs.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlusCircle size={17} />
          <span>Add New Product</span>
        </button>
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
            placeholder="Search SKU, name, or brand..."
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <label className="checkbox-toggle">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => {
              setIncludeInactive(e.target.checked);
              setPage(1);
            }}
          />
          <span>Show deactivated</span>
        </label>
      </div>

      {notice.text && <div className={`alert-banner ${notice.type}`}>{notice.text}</div>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name &amp; Brand</th>
              <th>Dimensions / Std Length</th>
              <th>Buy / Sell (₹)</th>
              <th>Stock / Min</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="table-empty">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="table-empty">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((prod) => (
                <tr key={prod._id} className={!prod.isActive ? "row-muted" : ""}>
                  <td>
                    <span className="mono-code">{prod.sku}</span>
                  </td>
                  <td>
                    <div className="cell-title">{prod.name}</div>
                    <div className="cell-sub">
                      {prod.category} · {prod.brand}
                    </div>
                  </td>
                  <td>
                    {prod.width}mm × {prod.thickness}mm
                    <div className="cell-sub">Std {prod.standardRollLength}m / roll</div>
                  </td>
                  <td className="mono-num">
                    ₹{prod.purchasePrice} / <strong>₹{prod.sellingPrice}</strong>
                  </td>
                  <td>
                    <strong>{prod.availableRolls}</strong> / min {prod.minStockLevel}
                  </td>
                  <td>
                    <span className={`status-badge ${prod.isActive ? "ok" : "neutral"}`}>
                      {prod.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="action-btn-group">
                      <button
                        type="button"
                        className="btn-sm btn-outline"
                        onClick={() => openEdit(prod)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`btn-sm ${
                          prod.isActive ? "btn-outline-danger" : "btn-accent"
                        }`}
                        onClick={() => toggleStatus(prod)}
                      >
                        {prod.isActive ? "Deactivate" : "Reactivate"}
                      </button>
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
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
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

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Tape Product" : "Add New Tape Product"}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form className="card-form plain" onSubmit={handleSave}>
              <div className="form-row-2">
                <label>
                  <span>Product Name *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Motobond Pro Acrylic Foam (19mm x 50m)"
                  />
                </label>
                <label>
                  <span>SKU *</span>
                  <input
                    type="text"
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
                    placeholder="e.g. MB-DAF-211"
                  />
                </label>
              </div>

              <div className="form-row-2">
                <label>
                  <span>Tape Category *</span>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Brand / Manufacturer *</span>
                  <input
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  />
                </label>
              </div>

              <div className="form-row-3">
                <label>
                  <span>Width (mm) *</span>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    required
                    value={form.width}
                    onChange={(e) => setForm({ ...form, width: e.target.value })}
                  />
                </label>
                <label>
                  <span>Thickness (mm) *</span>
                  <input
                    type="number"
                    min={0.01}
                    step={0.01}
                    required
                    value={form.thickness}
                    onChange={(e) => setForm({ ...form, thickness: e.target.value })}
                  />
                </label>
                <label>
                  <span>Std Roll Length (m) *</span>
                  <input
                    type="number"
                    min={1}
                    step={0.5}
                    required
                    value={form.standardRollLength}
                    onChange={(e) => setForm({ ...form, standardRollLength: e.target.value })}
                  />
                </label>
              </div>

              <div className="form-row-3">
                <label>
                  <span>Purchase Price (₹) *</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    required
                    value={form.purchasePrice}
                    onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                  />
                </label>
                <label>
                  <span>Selling Price (₹) *</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    required
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                  />
                </label>
                <label>
                  <span>Min Stock Level (Rolls) *</span>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={form.minStockLevel}
                    onChange={(e) => setForm({ ...form, minStockLevel: e.target.value })}
                  />
                </label>
              </div>

              <label>
                <span>Automotive Application</span>
                <input
                  type="text"
                  value={form.application}
                  onChange={(e) => setForm({ ...form, application: e.target.value })}
                  placeholder="e.g. Exterior trim & emblem mounting"
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

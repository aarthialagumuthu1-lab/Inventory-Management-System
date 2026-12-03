import { useEffect, useMemo, useState } from "react";
import { api } from "../../utils/api";
import { IconSearch } from "../Icons";

export function AddStockForm({ preselectedProductId = "", onStockAdded }) {
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [productFilter, setProductFilter] = useState("");
  const [loadingInit, setLoadingInit] = useState(true);

  const [form, setForm] = useState({
    productId: preselectedProductId,
    vendorId: "",
    quantity: 5,
    lengthPerRoll: "",
    purchasePrice: "",
    invoiceNumber: "",
    batchNumber: "",
    location: "Zone A-R1",
    performedBy: "Warehouse Staff",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "", rollIds: [] });

  useEffect(() => {
    let active = true;
    async function loadOptions() {
      setLoadingInit(true);
      try {
        const [prodRes, vendorRes] = await Promise.all([
          api.getProducts({ all: "true" }),
          api.getVendors(),
        ]);
        if (!active) return;
        const prodList = prodRes.products || [];
        setProducts(prodList);
        setVendors(vendorRes || []);
        if (preselectedProductId) {
          const matched = prodList.find((p) => p._id === preselectedProductId);
          if (matched) {
            setForm((prev) => ({
              ...prev,
              productId: matched._id,
              lengthPerRoll: matched.standardRollLength,
              purchasePrice: matched.purchasePrice,
            }));
          }
        }
      } catch (err) {
        if (active) setStatus({ type: "error", text: err.message, rollIds: [] });
      } finally {
        if (active) setLoadingInit(false);
      }
    }
    loadOptions();
    return () => {
      active = false;
    };
  }, [preselectedProductId]);

  const filteredProducts = useMemo(() => {
    if (!productFilter.trim()) return products;
    const q = productFilter.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, productFilter]);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === form.productId),
    [products, form.productId]
  );

  const handleProductChange = (productId) => {
    const prod = products.find((p) => p._id === productId);
    setForm((prev) => ({
      ...prev,
      productId,
      lengthPerRoll: prod ? prod.standardRollLength : "",
      purchasePrice: prod ? prod.purchasePrice : "",
    }));
  };

  const totalMetres = Number(
    ((Number(form.quantity) || 0) * (Number(form.lengthPerRoll) || 0)).toFixed(2)
  );
  const totalCost = Number(
    ((Number(form.quantity) || 0) * (Number(form.purchasePrice) || 0)).toFixed(2)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "", rollIds: [] });
    setSubmitting(true);
    try {
      const res = await api.receiveStock({
        ...form,
        quantity: Number(form.quantity),
        lengthPerRoll: Number(form.lengthPerRoll),
        purchasePrice: Number(form.purchasePrice),
      });
      setStatus({
        type: "success",
        text: res.message,
        rollIds: (res.rolls || []).map((r) => r.rollId),
      });
      setForm((prev) => ({
        ...prev,
        invoiceNumber: "",
        batchNumber: "",
        notes: "",
      }));
      if (onStockAdded) onStockAdded();
    } catch (err) {
      setStatus({ type: "error", text: err.message, rollIds: [] });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="portal-panel">
      <div className="panel-header">
        <div>
          <h2>Add New Stock (Roll Receipt)</h2>
          <p>
            Record incoming tape rolls from any vendor. Each roll is assigned a unique Roll ID and
            added immediately to available inventory.
          </p>
        </div>
      </div>

      {loadingInit ? (
        <p className="muted">Loading product &amp; vendor lists...</p>
      ) : (
        <div className="split-form-grid">
          <form className="card-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>
                <span>Filter Product Catalog ({products.length} SKUs)</span>
                <div className="search-input-wrap">
                  <IconSearch size={16} />
                  <input
                    type="search"
                    value={productFilter}
                    onChange={(e) => setProductFilter(e.target.value)}
                    placeholder="Type SKU or tape name to narrow dropdown..."
                  />
                </div>
              </label>
            </div>

            <label>
              <span>Select Existing Product *</span>
              <select
                required
                value={form.productId}
                onChange={(e) => handleProductChange(e.target.value)}
              >
                <option value="">-- Choose a tape product ({filteredProducts.length} shown) --</option>
                {filteredProducts.map((p) => (
                  <option key={p._id} value={p._id}>
                    [{p.sku}] {p.name} — Current: {p.availableRolls} rolls
                  </option>
                ))}
              </select>
            </label>

            <div className="form-row-2">
              <label>
                <span>Number of Rolls Received *</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  step={1}
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                />
              </label>

              <label>
                <span>Length per Roll (metres) *</span>
                <input
                  type="number"
                  min={0.5}
                  step={0.1}
                  required
                  value={form.lengthPerRoll}
                  onChange={(e) => setForm({ ...form, lengthPerRoll: e.target.value })}
                  placeholder="e.g. 50"
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span>Vendor / Supplier *</span>
                <select
                  required
                  value={form.vendorId}
                  onChange={(e) => setForm({ ...form, vendorId: e.target.value })}
                >
                  <option value="">-- Select vendor --</option>
                  {vendors.map((v) => (
                    <option key={v._id} value={v._id}>
                      {v.name} ({v.code})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Purchase Price per Roll (₹) *</span>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  required
                  value={form.purchasePrice}
                  onChange={(e) => setForm({ ...form, purchasePrice: e.target.value })}
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span>Purchase Invoice / PO #</span>
                <input
                  type="text"
                  value={form.invoiceNumber}
                  onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })}
                  placeholder="e.g. PO-2026-8841"
                />
              </label>

              <label>
                <span>Batch / Lot Number</span>
                <input
                  type="text"
                  value={form.batchNumber}
                  onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
                  placeholder="Auto-generated if blank"
                />
              </label>
            </div>

            <div className="form-row-2">
              <label>
                <span>Shelf / Rack Location</span>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Zone A-R2"
                />
              </label>

              <label>
                <span>Received By</span>
                <input
                  type="text"
                  value={form.performedBy}
                  onChange={(e) => setForm({ ...form, performedBy: e.target.value })}
                />
              </label>
            </div>

            <label>
              <span>Purchase Notes</span>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Optional inspection or delivery remark"
              />
            </label>

            {status.text && (
              <div className={`alert-banner ${status.type}`}>
                <div>
                  <strong>{status.text}</strong>
                  {status.rollIds.length > 0 && (
                    <div className="generated-rolls-list">
                      Generated Roll IDs: {status.rollIds.slice(0, 8).join(", ")}
                      {status.rollIds.length > 8 ? ` (+${status.rollIds.length - 8} more)` : ""}
                    </div>
                  )}
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Recording Stock Receipt..." : "Confirm & Add Stock to Inventory"}
            </button>
          </form>

          <aside className="summary-side-card">
            <h3>Receipt Summary</h3>
            {selectedProduct ? (
              <div className="summary-details">
                <div className="summary-row">
                  <span>Selected SKU</span>
                  <strong className="mono-code">{selectedProduct.sku}</strong>
                </div>
                <div className="summary-row">
                  <span>Product</span>
                  <strong>{selectedProduct.name}</strong>
                </div>
                <div className="summary-row">
                  <span>Current Shelf Stock</span>
                  <strong>
                    {selectedProduct.availableRolls} rolls ({selectedProduct.totalAvailableLength} m)
                  </strong>
                </div>
                <hr />
                <div className="summary-row">
                  <span>Incoming Rolls</span>
                  <strong>+{Number(form.quantity) || 0} rolls</strong>
                </div>
                <div className="summary-row">
                  <span>Total Added Length</span>
                  <strong className="text-accent-dark">+{totalMetres} m</strong>
                </div>
                <div className="summary-row">
                  <span>Total Purchase Value</span>
                  <strong>₹{totalCost.toLocaleString("en-IN")}</strong>
                </div>
              </div>
            ) : (
              <p className="muted">
                Select a tape product from the catalog to preview incoming roll count, total
                metres, and purchase value.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { api } from "../../utils/api";
import { IconPlusCircle, IconSearch } from "../Icons";

const EMPTY_VENDOR = {
  name: "",
  code: "",
  contactPerson: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  gstNumber: "",
  notes: "",
};

export function VendorManagement({ onChanged }) {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_VENDOR);
  const [saving, setSaving] = useState(false);

  const [vendorDetail, setVendorDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadVendors = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.getVendors(search);
      setVendors(list || []);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadVendors, 180);
    return () => clearTimeout(t);
  }, [loadVendors]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_VENDOR);
    setFormOpen(true);
    setNotice({ type: "", text: "" });
  };

  const openEdit = (v) => {
    setEditingId(v._id);
    setForm({
      name: v.name,
      code: v.code,
      contactPerson: v.contactPerson,
      phone: v.phone,
      email: v.email,
      address: v.address || "",
      city: v.city || "",
      gstNumber: v.gstNumber || "",
      notes: v.notes || "",
    });
    setFormOpen(true);
    setNotice({ type: "", text: "" });
  };

  const openHistory = async (vendorId) => {
    setDetailLoading(true);
    try {
      const res = await api.getVendorById(vendorId);
      setVendorDetail(res);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: "", text: "" });
    try {
      if (editingId) {
        await api.updateVendor(editingId, form);
        setNotice({ type: "success", text: `Updated vendor ${form.name}` });
      } else {
        await api.createVendor(form);
        setNotice({ type: "success", text: `Added new vendor ${form.name}` });
      }
      setFormOpen(false);
      await loadVendors();
      if (onChanged) onChanged();
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="portal-panel">
      <div className="panel-header">
        <div>
          <h2>Vendor Management</h2>
          <p>
            Manage supplier contacts, track products sourced from multiple vendors, and inspect
            vendor-wise purchase history.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <IconPlusCircle size={17} />
          <span>Add Vendor</span>
        </button>
      </div>

      <div className="toolbar-row">
        <div className="search-input-wrap">
          <IconSearch size={17} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendor name, code, contact person, or city..."
          />
        </div>
      </div>

      {notice.text && <div className={`alert-banner ${notice.type}`}>{notice.text}</div>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Vendor &amp; Location</th>
              <th>Contact Info</th>
              <th>Products Supplied</th>
              <th>Rolls &amp; Metres Purchased</th>
              <th>Total Spend</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="table-empty">
                  Loading vendors...
                </td>
              </tr>
            ) : vendors.length === 0 ? (
              <tr>
                <td colSpan={7} className="table-empty">
                  No vendors found.
                </td>
              </tr>
            ) : (
              vendors.map((v) => (
                <tr key={v._id}>
                  <td>
                    <span className="mono-code">{v.code}</span>
                  </td>
                  <td>
                    <div className="cell-title">{v.name}</div>
                    <div className="cell-sub">{v.city || v.address || "—"}</div>
                  </td>
                  <td>
                    <div>{v.contactPerson}</div>
                    <div className="cell-sub">
                      {v.phone} · {v.email}
                    </div>
                  </td>
                  <td>
                    <strong>{v.productsSuppliedCount}</strong> SKUs
                  </td>
                  <td>
                    <strong>{v.totalRollsPurchased}</strong> rolls
                    <div className="cell-sub">
                      {v.totalLengthPurchased.toLocaleString("en-IN")} m
                    </div>
                  </td>
                  <td className="mono-num">
                    <strong>₹{Math.round(v.totalSpend).toLocaleString("en-IN")}</strong>
                  </td>
                  <td className="text-right">
                    <div className="action-btn-group">
                      <button
                        type="button"
                        className="btn-sm btn-accent"
                        onClick={() => openHistory(v._id)}
                      >
                        Purchase History
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-outline"
                        onClick={() => openEdit(v)}
                      >
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Vendor Modal */}
      {formOpen && (
        <div className="modal-backdrop" onClick={() => setFormOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Vendor Details" : "Add New Vendor"}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <form className="card-form plain" onSubmit={handleSave}>
              <div className="form-row-2">
                <label>
                  <span>Vendor Name *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label>
                  <span>Vendor Code *</span>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. VND-APEX"
                  />
                </label>
              </div>
              <div className="form-row-2">
                <label>
                  <span>Contact Person *</span>
                  <input
                    type="text"
                    required
                    value={form.contactPerson}
                    onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  />
                </label>
                <label>
                  <span>Phone *</span>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
              </div>
              <div className="form-row-2">
                <label>
                  <span>Email *</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
                <label>
                  <span>City</span>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </label>
              </div>
              <div className="form-row-2">
                <label>
                  <span>Address</span>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </label>
                <label>
                  <span>GST / Tax ID</span>
                  <input
                    type="text"
                    value={form.gstNumber}
                    onChange={(e) => setForm({ ...form, gstNumber: e.target.value.toUpperCase() })}
                  />
                </label>
              </div>
              <label>
                <span>Notes</span>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add Vendor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Purchase History & Products Modal */}
      {(vendorDetail || detailLoading) && (
        <div className="modal-backdrop" onClick={() => setVendorDetail(null)}>
          <div className="modal-card large" onClick={(e) => e.stopPropagation()}>
            {detailLoading ? (
              <p>Loading vendor purchase history...</p>
            ) : (
              <>
                <div className="modal-header">
                  <div>
                    <span className="mono-code">{vendorDetail.vendor.code}</span>
                    <h3>{vendorDetail.vendor.name}</h3>
                    <p className="muted">
                      {vendorDetail.vendor.contactPerson} · {vendorDetail.vendor.phone} ·{" "}
                      {vendorDetail.vendor.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="modal-close"
                    onClick={() => setVendorDetail(null)}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <h4 className="modal-subhead">
                  Products Purchased from This Vendor ({vendorDetail.productBreakdown.length})
                </h4>
                <div className="table-wrap modal-table">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>SKU</th>
                        <th>Product</th>
                        <th>Total Rolls Supplied</th>
                        <th>Currently Available</th>
                        <th>Remaining Metres</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vendorDetail.productBreakdown.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="table-empty">
                            No rolls purchased from this vendor yet.
                          </td>
                        </tr>
                      ) : (
                        vendorDetail.productBreakdown.map((item) => (
                          <tr key={item._id}>
                            <td>
                              <span className="mono-code">{item.product.sku}</span>
                            </td>
                            <td>
                              <div className="cell-title">{item.product.name}</div>
                              <div className="cell-sub">{item.product.category}</div>
                            </td>
                            <td>{item.totalRollsSupplied}</td>
                            <td>{item.availableRolls}</td>
                            <td className="mono-num">{item.totalRemainingLength} m</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <h4 className="modal-subhead">
                  Vendor-Wise Purchase History ({vendorDetail.purchaseHistory.length} receipts)
                </h4>
                <div className="table-wrap modal-table">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Invoice #</th>
                        <th>Product</th>
                        <th>Rolls / Metres</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vendorDetail.purchaseHistory.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="table-empty">
                            No purchase receipts recorded yet.
                          </td>
                        </tr>
                      ) : (
                        vendorDetail.purchaseHistory.map((tx) => (
                          <tr key={tx._id}>
                            <td className="nowrap">
                              {new Date(tx.createdAt).toLocaleDateString("en-IN")}
                            </td>
                            <td className="mono-code">{tx.invoiceNumber || "—"}</td>
                            <td>
                              {tx.product ? `${tx.product.sku} · ${tx.product.name}` : "—"}
                            </td>
                            <td>
                              {tx.quantityRolls} rolls (+{tx.lengthDelta}m)
                            </td>
                            <td className="mono-num">
                              ₹{Math.round(tx.totalAmount || 0).toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))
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

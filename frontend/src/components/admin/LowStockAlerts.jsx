import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import { IconAlert } from "../Icons";

export function LowStockAlerts({ onRestockProduct, refreshKey = 0 }) {
  const [lowProducts, setLowProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [editingThreshold, setEditingThreshold] = useState({});
  const [localReload, setLocalReload] = useState(0);

  useEffect(() => {
    let active = true;
    api
      .getProducts({ lowStockOnly: "true", all: "true" })
      .then((res) => {
        if (!active) return;
        const list = (res.products || []).sort(
          (a, b) => a.availableRolls - b.availableRolls
        );
        setLowProducts(list);
      })
      .catch((err) => {
        if (active) setNotice({ type: "error", text: err.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshKey, localReload]);

  const updateThreshold = async (prod) => {
    const newMin = Number(editingThreshold[prod._id] ?? prod.minStockLevel);
    if (!Number.isFinite(newMin) || newMin < 0) return;
    try {
      await api.updateProduct(prod._id, { minStockLevel: newMin });
      setNotice({
        type: "success",
        text: `Updated minimum stock level for ${prod.sku} to ${newMin} rolls.`,
      });
      setLocalReload((n) => n + 1);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    }
  };

  return (
    <div className="portal-panel">
      <div className="panel-header">
        <div>
          <h2>
            <IconAlert size={20} /> Low-Stock Alerts &amp; Threshold Control
          </h2>
          <p>
            Active products falling below their minimum roll threshold (
            <strong>{lowProducts.length}</strong> alerts).
          </p>
        </div>
      </div>

      {notice.text && <div className={`alert-banner ${notice.type}`}>{notice.text}</div>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Severity</th>
              <th>SKU &amp; Product</th>
              <th>Available Stock</th>
              <th>Minimum Threshold (Rolls)</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="table-empty">
                  Checking stock thresholds...
                </td>
              </tr>
            ) : lowProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="table-empty">
                  All products meet or exceed their minimum stock thresholds.
                </td>
              </tr>
            ) : (
              lowProducts.map((prod) => (
                <tr key={prod._id}>
                  <td>
                    <span
                      className={`status-badge ${
                        prod.availableRolls === 0 ? "danger" : "warn"
                      }`}
                    >
                      {prod.availableRolls === 0 ? "Out of Stock" : "Low Stock"}
                    </span>
                  </td>
                  <td>
                    <div className="cell-title">
                      <span className="mono-code">{prod.sku}</span> · {prod.name}
                    </div>
                    <div className="cell-sub">
                      {prod.category} · {prod.brand}
                    </div>
                  </td>
                  <td>
                    <strong>{prod.availableRolls} rolls</strong>
                    <div className="cell-sub">{prod.totalAvailableLength} m available</div>
                  </td>
                  <td>
                    <div className="inline-threshold">
                      <input
                        type="number"
                        min={0}
                        value={editingThreshold[prod._id] ?? prod.minStockLevel}
                        onChange={(e) =>
                          setEditingThreshold({
                            ...editingThreshold,
                            [prod._id]: e.target.value,
                          })
                        }
                      />
                      <button
                        type="button"
                        className="btn-sm btn-outline"
                        onClick={() => updateThreshold(prod)}
                      >
                        Save Min
                      </button>
                    </div>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="btn-sm btn-restock"
                      onClick={() => onRestockProduct(prod._id)}
                    >
                      Restock Now
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

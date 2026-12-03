import { useEffect, useState } from "react";
import { api } from "../../utils/api";
import { IconSearch } from "../Icons";

export function StockHistoryView({ refreshKey = 0 }) {
  const [transactions, setTransactions] = useState([]);
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      setLoading(true);
      setError("");
      try {
        const res = await api.getTransactions({
          type: typeFilter,
          search,
          page,
          limit: 25,
        });
        if (!active) return;
        setTransactions(res.transactions || []);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    const t = setTimeout(loadHistory, 180);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [typeFilter, search, page, refreshKey]);

  const formatDate = (iso) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="portal-panel">
      <div className="panel-header">
        <div>
          <h2>Stock History &amp; Movement Log</h2>
          <p>
            Complete audit trail of <strong>{total}</strong> stock receipts, tape cuts, and roll
            adjustments.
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
            placeholder="Search by product, SKU, Roll ID, invoice, or work order..."
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter transaction type"
        >
          <option value="All">All Movements</option>
          <option value="RECEIPT">Stock Received (RECEIPT)</option>
          <option value="CUT">Tape Consumed (CUT)</option>
          <option value="ADJUSTMENT">Damage / Adjustments</option>
        </select>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date &amp; Time</th>
              <th>Type</th>
              <th>Product &amp; SKU</th>
              <th>Roll Details</th>
              <th>Length Change</th>
              <th>Vendor / Reference</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="table-empty">
                  Loading stock transactions...
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="table-empty">
                  No matching stock transactions found.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx._id}>
                  <td className="nowrap">{formatDate(tx.createdAt)}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        tx.type === "RECEIPT"
                          ? "ok"
                          : tx.type === "CUT"
                          ? "info"
                          : "warn"
                      }`}
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td>
                    <div className="cell-title">{tx.product ? tx.product.name : "—"}</div>
                    <div className="cell-sub">
                      <span className="mono-code">{tx.product ? tx.product.sku : "—"}</span>
                    </div>
                  </td>
                  <td>
                    <div className="mono-code">
                      {tx.rollIds && tx.rollIds.length > 0
                        ? tx.rollIds.length > 2
                          ? `${tx.rollIds[0]} (+${tx.rollIds.length - 1} more)`
                          : tx.rollIds.join(", ")
                        : "—"}
                    </div>
                    {tx.lengthBefore !== null && tx.lengthAfter !== null && (
                      <div className="cell-sub">
                        {tx.lengthBefore}m → {tx.lengthAfter}m
                      </div>
                    )}
                  </td>
                  <td>
                    <strong
                      className={`mono-num ${
                        tx.lengthDelta >= 0 ? "text-success" : "text-danger"
                      }`}
                    >
                      {tx.lengthDelta >= 0 ? `+${tx.lengthDelta} m` : `${tx.lengthDelta} m`}
                    </strong>
                    <div className="cell-sub">{tx.quantityRolls} roll(s)</div>
                  </td>
                  <td>
                    <div>
                      {tx.vendor ? tx.vendor.name : tx.jobReference || tx.performedBy}
                    </div>
                    <div className="cell-sub">{tx.reason}</div>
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
    </div>
  );
}

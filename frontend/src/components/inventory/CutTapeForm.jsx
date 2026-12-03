import { useEffect, useMemo, useState } from "react";
import { api } from "../../utils/api";
import { IconScissors, IconSearch } from "../Icons";

export function CutTapeForm({ preselectedProduct = null, preselectedRoll = null, onCutCompleted }) {
  const [products, setProducts] = useState([]);
  const [productFilter, setProductFilter] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(preselectedProduct?._id || "");
  const [availableRolls, setAvailableRolls] = useState([]);
  const [selectedRollId, setSelectedRollId] = useState(preselectedRoll?._id || "");
  const [cutLength, setCutLength] = useState("");
  const [jobReference, setJobReference] = useState("");
  const [performedBy, setPerformedBy] = useState("Operations Staff");
  const [notes, setNotes] = useState("");
  const [loadingRolls, setLoadingRolls] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    api
      .getProducts({ all: "true" })
      .then((res) => setProducts(res.products || []))
      .catch((err) => setStatus({ type: "error", text: err.message }));
  }, []);

  useEffect(() => {
    if (!selectedProductId) return;
    let active = true;
    api
      .getRolls({ productId: selectedProductId, status: "Available" })
      .then((rolls) => {
        if (!active) return;
        const usable = (rolls || []).filter((r) => r.remainingLength > 0);
        setAvailableRolls(usable);
        setSelectedRollId((prev) => {
          if (usable.length === 0) return "";
          return usable.some((r) => r._id === prev) ? prev : usable[0]._id;
        });
      })
      .catch((err) => {
        if (active) setStatus({ type: "error", text: err.message });
      })
      .finally(() => {
        if (active) setLoadingRolls(false);
      });
    return () => {
      active = false;
    };
  }, [selectedProductId]);

  const filteredProducts = useMemo(() => {
    if (!productFilter.trim()) return products;
    const q = productFilter.toLowerCase();
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [products, productFilter]);

  const activeRolls = useMemo(
    () => (selectedProductId ? availableRolls : []),
    [selectedProductId, availableRolls]
  );
  const selectedRoll = useMemo(
    () => activeRolls.find((r) => r._id === selectedRollId) || null,
    [activeRolls, selectedRollId]
  );

  const cutNum = Number(cutLength);
  const isValidCut =
    selectedRoll &&
    Number.isFinite(cutNum) &&
    cutNum > 0 &&
    cutNum <= selectedRoll.remainingLength;

  const remainingAfterCut =
    selectedRoll && Number.isFinite(cutNum) && cutNum >= 0
      ? Number((selectedRoll.remainingLength - cutNum).toFixed(2))
      : null;

  const exceedsRoll =
    selectedRoll && Number.isFinite(cutNum) && cutNum > selectedRoll.remainingLength;

  const ratioPct =
    selectedRoll && selectedRoll.originalLength > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              ((remainingAfterCut !== null && !exceedsRoll
                ? remainingAfterCut
                : selectedRoll.remainingLength) /
                selectedRoll.originalLength) *
                100
            )
          )
        )
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidCut) return;
    setSubmitting(true);
    setStatus({ type: "", text: "" });
    try {
      const res = await api.cutRoll({
        rollId: selectedRoll._id,
        cutLength: cutNum,
        jobReference,
        performedBy,
        notes,
      });
      setStatus({ type: "success", text: res.message });
      setCutLength("");
      setJobReference("");
      setNotes("");

      const updatedRolls = await api.getRolls({
        productId: selectedProductId,
        status: "Available",
      });
      const usable = (updatedRolls || []).filter((r) => r.remainingLength > 0);
      setAvailableRolls(usable);
      if (usable.length > 0 && !usable.some((r) => r._id === selectedRoll._id)) {
        setSelectedRollId(usable[0]._id);
      }
      if (onCutCompleted) onCutCompleted();
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="split-form-grid">
      {/* Left Column: Cut Input Console */}
      <form className="portal-panel card-form" onSubmit={handleSubmit}>
        <div className="panel-header" style={{ marginBottom: 4 }}>
          <div>
            <h2>Precision Tape Cutting Console</h2>
            <p>Select a Roll ID and enter the required cutting length in metres.</p>
          </div>
          <span className="status-badge warn">Slitter #03</span>
        </div>

        <label>
          <span>Search Product by Name or SKU</span>
          <div className="search-input-wrap">
            <IconSearch size={16} />
            <input
              type="search"
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              placeholder="Search SKU or tape name..."
            />
          </div>
        </label>

        <label>
          <span>Select Tape Product *</span>
          <select
            required
            value={selectedProductId}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedProductId(nextId);
              setSelectedRollId("");
              setAvailableRolls([]);
              setLoadingRolls(Boolean(nextId));
              setStatus({ type: "", text: "" });
            }}
          >
            <option value="">-- Choose a tape product --</option>
            {filteredProducts.map((p) => (
              <option key={p._id} value={p._id}>
                [{p.sku}] {p.name} ({p.availableRolls} rolls · {p.totalAvailableLength}m)
              </option>
            ))}
          </select>
        </label>

        <div className="form-row-2">
          <label>
            <span>Source Roll ID *</span>
            {loadingRolls ? (
              <div className="muted">Loading available rolls...</div>
            ) : (
              <select
                required
                disabled={!selectedProductId || activeRolls.length === 0}
                value={selectedRollId}
                onChange={(e) => setSelectedRollId(e.target.value)}
              >
                {activeRolls.length === 0 ? (
                  <option value="">
                    {selectedProductId
                      ? "No available rolls in stock"
                      : "Select a product first"}
                  </option>
                ) : (
                  activeRolls.map((roll) => (
                    <option key={roll._id} value={roll._id}>
                      {roll.rollId} ({roll.remainingLength}m avail)
                    </option>
                  ))
                )}
              </select>
            )}
          </label>

          <label>
            <span>Cut Length (Metres) *</span>
            <input
              type="number"
              min={0.1}
              step={0.1}
              max={selectedRoll ? selectedRoll.remainingLength : undefined}
              required
              disabled={!selectedRoll}
              value={cutLength}
              onChange={(e) => setCutLength(e.target.value)}
              placeholder={selectedRoll ? `Max ${selectedRoll.remainingLength}m` : "0.0"}
            />
          </label>
        </div>

        <div className="form-row-2">
          <label>
            <span>OEM Line / Work Order Reference</span>
            <input
              type="text"
              value={jobReference}
              onChange={(e) => setJobReference(e.target.value)}
              placeholder="e.g. WO-TIER1-482"
            />
          </label>

          <label>
            <span>Operator Name</span>
            <input
              type="text"
              value={performedBy}
              onChange={(e) => setPerformedBy(e.target.value)}
            />
          </label>
        </div>

        <label>
          <span>Cutting Notes</span>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional line/shift remark"
          />
        </label>

        {exceedsRoll && (
          <div className="alert-banner error">
            Cannot cut {cutNum}m — exceeds available roll length ({selectedRoll.remainingLength}m).
          </div>
        )}

        {status.text && <div className={`alert-banner ${status.type}`}>{status.text}</div>}

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary" disabled={submitting || !isValidCut}>
            <IconScissors size={17} />
            <span>{submitting ? "Updating Roll..." : "Execute Cut & Return Roll"}</span>
          </button>
        </div>
      </form>

      {/* Right Column: Gradient-Bordered Live Cut Telemetry Card */}
      <div className="telemetry-gradient-frame">
        <article className="telemetry-inner">
          <header className="hud-header">
            <div>
              <span className="section-kicker">Live Cut Telemetry</span>
              <h3 style={{ marginTop: 4 }}>
                {selectedRoll ? selectedRoll.rollId : "Select a Roll"}
              </h3>
            </div>
            <span
              className={`status-badge ${
                exceedsRoll ? "danger" : selectedRoll ? "ok" : "neutral"
              }`}
            >
              {exceedsRoll ? "Exceeds Limit" : selectedRoll ? "Valid Cut" : "Standby"}
            </span>
          </header>

          {selectedRoll ? (
            <>
              <div className="telemetry-3col">
                <div className="tele-box">
                  <span>Current</span>
                  <strong className="tabular-nums">{selectedRoll.remainingLength}m</strong>
                </div>
                <div className="tele-box cut">
                  <span>Cut</span>
                  <strong className="tabular-nums text-warning">
                    {cutLength ? `-${cutNum}m` : "0m"}
                  </strong>
                </div>
                <div className={`tele-box ${exceedsRoll ? "bad" : "rem"}`}>
                  <span>Remaining</span>
                  <strong className={`tabular-nums ${exceedsRoll ? "text-danger" : "text-success"}`}>
                    {exceedsRoll
                      ? "Invalid"
                      : remainingAfterCut !== null
                      ? `${remainingAfterCut}m`
                      : `${selectedRoll.remainingLength}m`}
                  </strong>
                </div>
              </div>

              <div>
                <div className="sku-meta-line" style={{ marginBottom: 6 }}>
                  <span className="mono-code">Post-Cut Shelf Ratio</span>
                  <span className="mono-num tabular-nums">{ratioPct}%</span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${exceedsRoll ? "warn" : ""}`}
                    style={{ width: `${ratioPct}%` }}
                  />
                </div>
              </div>

              <div className="summary-details">
                <div className="summary-row">
                  <span>Vendor</span>
                  <strong>{selectedRoll.vendor ? selectedRoll.vendor.name : "—"}</strong>
                </div>
                <div className="summary-row">
                  <span>Rack Location</span>
                  <strong>{selectedRoll.location || "Rack A-01"}</strong>
                </div>
                {remainingAfterCut === 0 && !exceedsRoll && (
                  <p className="cell-sub">
                    Roll will reach 0m and automatically transition to <strong>Depleted</strong>.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="muted">
              Choose a tape product and an available Roll ID to preview live remaining metre
              telemetry before cutting.
            </p>
          )}
        </article>
      </div>
    </div>
  );
}

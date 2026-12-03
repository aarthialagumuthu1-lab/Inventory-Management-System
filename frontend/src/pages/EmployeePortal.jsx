import { useState } from "react";
import { InventoryView } from "../components/inventory/InventoryView";
import { AddStockForm } from "../components/inventory/AddStockForm";
import { CutTapeForm } from "../components/inventory/CutTapeForm";
import { StockHistoryView } from "../components/inventory/StockHistoryView";
import { IconHistory, IconPackage, IconPlusCircle, IconScissors } from "../components/Icons";
import { Link } from "../utils/router";

const TABS = [
  { id: "inventory", label: "Inventory View", icon: IconPackage },
  { id: "add-stock", label: "Add New Stock", icon: IconPlusCircle },
  { id: "cut-tape", label: "Tape Cutting", icon: IconScissors },
  { id: "history", label: "Stock History", icon: IconHistory },
];

export function EmployeePortal() {
  const [activeTab, setActiveTab] = useState("inventory");
  const [refreshKey, setRefreshKey] = useState(0);
  const [cutContext, setCutContext] = useState({ product: null, roll: null });

  const handleQuickCut = (product, roll = null) => {
    setCutContext({ product, roll });
    setActiveTab("cut-tape");
  };

  const triggerRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="portal-shell">
      <header className="employee-gradient-header">
        <div className="container employee-header-inner">
          <div className="portal-top-row">
            <div className="portal-title-wrap">
              <span className="portal-badge-icon">
                <IconPackage size={21} />
              </span>
              <div>
                <div className="portal-title-line">
                  <h1>Employee Operations Portal</h1>
                  <span className="route-tag">/employee</span>
                </div>
                <p>Chakan Plant · Shop-Floor Slitting, Roll Inspection &amp; Stock Intake</p>
              </div>
            </div>

            <div className="nav-portal-actions">
              <Link to="/" className="portal-pill employee">
                <span>Public Site</span>
              </Link>
              <Link to="/admin" className="portal-pill employee">
                <span>Admin Portal</span>
              </Link>
            </div>
          </div>

          <nav className="segmented-tabs-wrap" aria-label="Employee Portal Sections">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`seg-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="container portal-content">
        {activeTab === "inventory" && (
          <InventoryView onQuickCut={handleQuickCut} refreshKey={refreshKey} />
        )}
        {activeTab === "add-stock" && <AddStockForm onStockAdded={triggerRefresh} />}
        {activeTab === "cut-tape" && (
          <CutTapeForm
            key={`${cutContext.product?._id || "none"}-${cutContext.roll?._id || "none"}`}
            preselectedProduct={cutContext.product}
            preselectedRoll={cutContext.roll}
            onCutCompleted={triggerRefresh}
          />
        )}
        {activeTab === "history" && <StockHistoryView refreshKey={refreshKey} />}
      </div>
    </div>
  );
}

import { useState } from "react";
import { AdminDashboard } from "../components/admin/AdminDashboard";
import { ProductManagement } from "../components/admin/ProductManagement";
import { VendorManagement } from "../components/admin/VendorManagement";
import { LowStockAlerts } from "../components/admin/LowStockAlerts";
import { InventoryView } from "../components/inventory/InventoryView";
import { AddStockForm } from "../components/inventory/AddStockForm";
import { CutTapeForm } from "../components/inventory/CutTapeForm";
import { StockHistoryView } from "../components/inventory/StockHistoryView";
import {
  IconAlert,
  IconDashboard,
  IconHistory,
  IconPackage,
  IconPlusCircle,
  IconScissors,
  IconShield,
  IconTruck,
} from "../components/Icons";
import { Link } from "../utils/router";

const ADMIN_TABS = [
  { id: "dashboard", label: "Dashboard", icon: IconDashboard },
  { id: "products", label: "Products", icon: IconShield },
  { id: "vendors", label: "Vendors", icon: IconTruck },
  { id: "alerts", label: "Low-Stock Alerts", icon: IconAlert },
  { id: "inventory", label: "Inventory View", icon: IconPackage },
  { id: "add-stock", label: "Add Stock", icon: IconPlusCircle },
  { id: "cut-tape", label: "Tape Cutting", icon: IconScissors },
  { id: "history", label: "Stock History", icon: IconHistory },
];

export function AdminPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);
  const [restockProductId, setRestockProductId] = useState("");
  const [cutContext, setCutContext] = useState({ product: null, roll: null });

  const triggerRefresh = () => setRefreshKey((k) => k + 1);

  const handleRestockProduct = (productId) => {
    setRestockProductId(productId);
    setActiveTab("add-stock");
  };

  const handleQuickCut = (product, roll = null) => {
    setCutContext({ product, roll });
    setActiveTab("cut-tape");
  };

  return (
    <div className="portal-shell">
      <header className="admin-frosted-header">
        <div className="container admin-header-inner">
          <div className="portal-top-row">
            <div className="portal-title-wrap admin-title-wrap">
              <span className="brand-circle-badge">
                <IconDashboard size={18} />
              </span>
              <div>
                <div className="portal-title-line">
                  <h1>Admin Control Portal</h1>
                  <span className="mono-pill">/admin</span>
                </div>
                <p>Motobond Industries · Executive Inventory, Vendor &amp; Slitting Governance</p>
              </div>
            </div>

            <div className="nav-portal-actions">
              <button
                type="button"
                className="btn-sm btn-accent"
                onClick={() => setActiveTab("products")}
              >
                <IconPlusCircle size={14} />
                <span>Manage SKUs</span>
              </button>
              <Link to="/employee" className="portal-pill employee">
                <span>Employee Portal</span>
              </Link>
              <Link to="/" className="mono-pill">
                <span>Public Site</span>
              </Link>
            </div>
          </div>

          <nav className="admin-pills-row" aria-label="Admin Portal Sections">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-tab-pill ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="container portal-content">
        {activeTab === "dashboard" && (
          <AdminDashboard
            onNavigateTab={setActiveTab}
            onRestockProduct={handleRestockProduct}
            refreshKey={refreshKey}
          />
        )}
        {activeTab === "products" && <ProductManagement onChanged={triggerRefresh} />}
        {activeTab === "vendors" && <VendorManagement onChanged={triggerRefresh} />}
        {activeTab === "alerts" && (
          <LowStockAlerts
            onRestockProduct={handleRestockProduct}
            refreshKey={refreshKey}
          />
        )}
        {activeTab === "inventory" && (
          <InventoryView onQuickCut={handleQuickCut} refreshKey={refreshKey} />
        )}
        {activeTab === "add-stock" && (
          <AddStockForm
            preselectedProductId={restockProductId}
            onStockAdded={triggerRefresh}
          />
        )}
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

import "./App.css";
import { RouterProvider } from "./utils/router";
import { useRouter } from "./utils/routerContext";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { LandingPage } from "./pages/LandingPage";
import { EmployeePortal } from "./pages/EmployeePortal";
import { AdminPortal } from "./pages/AdminPortal";

function AuroraBackdrop() {
  return (
    <div aria-hidden="true" className="aurora-backdrop">
      <div className="aurora-orb orb-cyan" />
      <div className="aurora-orb orb-indigo" />
      <div className="aurora-orb orb-orchid" />
      <div className="aurora-orb orb-amber" />

      {/* Subtle Automotive Tire & Car Edge Motifs */}
      <svg className="edge-motif motif-tire-tl" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="60" cy="60" r="50" strokeDasharray="6 4" />
        <circle cx="60" cy="60" r="38" />
        <circle cx="60" cy="60" r="16" />
        <path d="M60 22V44M60 76V98M22 60H44M76 60H98M33 33L48 48M72 72L87 87M87 33L72 48M48 72L33 87" />
      </svg>

      <svg className="edge-motif motif-car-tr" viewBox="0 0 200 80" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 54H12C9 54 8 51 9 48L14 36C16 32 22 29 30 28L56 14C66 9 82 8 106 8C130 8 148 15 162 27L184 32C190 34 193 38 193 44V50C193 53 190 54 186 54H174" />
        <path d="M64 54H138" />
        <circle cx="46" cy="54" r="14" />
        <circle cx="46" cy="54" r="6" />
        <circle cx="156" cy="54" r="14" />
        <circle cx="156" cy="54" r="6" />
        <path d="M62 28L76 15H124L142 28H62Z" />
      </svg>

      <svg className="edge-motif motif-tire-ml" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="60" cy="60" r="52" strokeDasharray="8 5" />
        <circle cx="60" cy="60" r="40" />
        <circle cx="60" cy="60" r="12" />
        <path d="M60 20L66 48M95 40L72 54M95 80L72 66M60 100L54 72M25 80L48 66M25 40L48 54" />
      </svg>

      <svg className="edge-motif motif-car-br" viewBox="0 0 200 80" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 54H12C9 54 8 51 9 48L14 36C16 32 22 29 30 28L56 14C66 9 82 8 106 8C130 8 148 15 162 27L184 32C190 34 193 38 193 44V50C193 53 190 54 186 54H174" />
        <path d="M64 54H138" />
        <circle cx="46" cy="54" r="14" />
        <circle cx="156" cy="54" r="14" />
      </svg>
    </div>
  );
}

function AppRoutes() {
  const { path } = useRouter();

  const renderPage = () => {
    if (path.startsWith("/employee")) {
      return <EmployeePortal />;
    }
    if (path.startsWith("/admin")) {
      return <AdminPortal />;
    }
    return <LandingPage />;
  };

  return (
    <div className="app-shell">
      <AuroraBackdrop />
      <Navbar />
      <div className="app-main">{renderPage()}</div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}

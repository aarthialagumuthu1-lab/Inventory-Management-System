import { useCallback, useEffect, useState } from "react";
import { RouterContext, useRouter } from "./routerContext";

const ROUTE_TITLES = {
  "/": "Motobond Industries | Automotive Adhesive Tape Solutions & Inventory Portal",
  "/employee": "Employee Portal | Motobond Industries Inventory System",
  "/admin": "Admin Portal | Motobond Industries Inventory Control",
};

export function RouterProvider({ children }) {
  const [path, setPath] = useState(() => window.location.pathname || "/");

  const navigate = useCallback((to) => {
    if (to.startsWith("#")) {
      const el = document.getElementById(to.slice(1));
      if (el) el.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const [pathname, hash] = to.split("#");
    const targetPath = pathname || "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", to);
      setPath(targetPath);
    }
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname || "/");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const base = path.startsWith("/employee")
      ? "/employee"
      : path.startsWith("/admin")
      ? "/admin"
      : "/";
    document.title = ROUTE_TITLES[base] || ROUTE_TITLES["/"];
  }, [path]);

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function Link({ to, className = "", children, onClick, ...rest }) {
  const { navigate } = useRouter();
  const handleClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (onClick) onClick(e);
    navigate(to);
  };
  return (
    <a href={to} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
}

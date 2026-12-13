
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { logout } from "../services/auth";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("sidebarCollapsed") === "true";
  });

  const toggleSidebar = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem("sidebarCollapsed", String(newState));
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: (
        <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13h8V3H3v10zm10 8h8V11h-8v10zM3 21h8v-6H3v6zm10-12h8V3h-8v6z" />
        </svg>
      ),
    },
    {
      name: "Productos",
      path: "/products",
      icon: (
        <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10m-8-14v10l8 4" />
        </svg>
      ),
    },
    {
      name: "Clientes",
      path: "/customers",
      icon: (
        <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.196-2.04M17 20H7m10 0v-2c0-.72-.154-1.404-.43-2.02M7 20H2v-2a3 3 0 015.196-2.04M7 20v-2c0-.72.154-1.404.43-2.02m0 0a5 5 0 019.14 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      name: "Ventas",
      path: "/sales",
      icon: (
        <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l2.4 12.4a2 2 0 002 1.6h8.8a2 2 0 002-1.6L22 7H6M10 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" />
        </svg>
      ),
    },
  ];

  return (
    <aside
      className={`sticky top-4 ml-4 my-4 flex h-[calc(100vh-2rem)] shrink-0 flex-col rounded-2xl bg-slate-900 text-white shadow-xl transition-all duration-200 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo y botón para contraer */}
      <div
        className={`flex items-center border-b border-slate-800 py-6 ${
          collapsed ? "flex-col gap-4 px-3" : "justify-between gap-3 px-5"
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6.5L12 3l8 3.5v11L12 21l-8-3.5v-11z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M4 6.5l8 4 8-4" />
            </svg>
          </div>

          {!collapsed && (
            <div className="whitespace-nowrap">
              <h1 className="text-lg font-bold tracking-wide">ERP-Ligero</h1>
              <p className="text-xs text-slate-400">Sistema de gestión</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSidebar}
          title={collapsed ? "Expandir menú" : "Contraer menú"}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <svg
            className={`h-5 w-5 transition-transform duration-200 ${
              collapsed ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Navegación */}
      <div className="flex-1 overflow-y-auto px-3 py-8">
        {!collapsed && (
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Menú principal
          </p>
        )}

        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                title={collapsed ? item.name : ""}
                className={`flex w-full items-center rounded-lg py-3 text-sm font-medium transition-colors ${
                  collapsed ? "justify-center px-2" : "gap-3 px-4"
                } ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.icon}
                {!collapsed && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Cerrar sesión */}
      <div className="border-t border-slate-800 p-3">
        <button
          onClick={handleLogout}
          title={collapsed ? "Cerrar sesión" : ""}
          className={`flex w-full items-center rounded-lg py-3 text-sm font-medium text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400 ${
            collapsed ? "justify-center px-2" : "gap-3 px-4"
          }`}
        >
          <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5m5 5H3" />
          </svg>

          {!collapsed && <span>Cerrar sesión</span>}
        </button>
      </div>
    </aside>
  );
}

export default Navbar;


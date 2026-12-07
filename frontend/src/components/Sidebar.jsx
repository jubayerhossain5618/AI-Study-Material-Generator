import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  User,
} from "lucide-react";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";
import BrandLogo from "./BrandLogo";

function Sidebar({
  mobileOpen,
  setMobileOpen,
  collapsed,
  setCollapsed,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem("user_profile");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const res = await apiFetch("/api/auth/profile");
        if (res.ok) {
          const data = await res.json();
          setUser(data);
          localStorage.setItem("user_profile", JSON.stringify(data));
        }
      } catch {
        // Keep cached user if network request fails
      }
    };
    fetchProfile();
  }, []);

  const closeMobile = () => {
    if (setMobileOpen) setMobileOpen(false);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_profile");
    closeMobile();
    showToast("Logged out successfully", "info");
    navigate("/login");
  };

  const mainNav = [
    { path: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { path: "/upload", label: "My Documents", icon: FolderOpen },
    { path: "/summary", label: "AI Summary", icon: FileText },
    { path: "/mcq", label: "MCQ Generator", icon: CheckCircle2 },
    { path: "/flashcards", label: "Flashcards", icon: Layers },
    { path: "/quiz", label: "Quiz Generator", icon: GraduationCap },
    { path: "/chatbot", label: "AI Chat Tutor", icon: Bot },
  ];

  const accountNav = [
    { path: "/profile", label: "Profile", icon: User },
    { path: "/profile?tab=settings", label: "Settings", icon: Settings },
  ];

  if (user?.role === "admin") {
    accountNav.push({
      path: "/admin",
      label: "Admin Panel",
      icon: Shield,
    });
  }

  const isPathActive = (itemPath) => {
    if (itemPath.includes("?tab=settings")) {
      return (
        location.pathname === "/profile" &&
        location.search.includes("tab=settings")
      );
    }
    if (itemPath === "/profile") {
      return (
        location.pathname === "/profile" &&
        !location.search.includes("tab=settings")
      );
    }
    return location.pathname === itemPath;
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? "open" : ""}`}
        onClick={closeMobile}
      />

      <aside
        className={`sidebar ${collapsed ? "collapsed" : ""} ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        <div className="sidebar-top">
          <div className="sidebar-header">
            <BrandLogo
              to="/dashboard"
              iconOnly={collapsed}
              size="sm"
              onClick={closeMobile}
            />

            {setCollapsed && (
              <button
                type="button"
                className="sidebar-collapse-btn"
                onClick={() => setCollapsed(!collapsed)}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-label="Toggle sidebar width"
              >
                {collapsed ? (
                  <ChevronRight size={16} />
                ) : (
                  <ChevronLeft size={16} />
                )}
              </button>
            )}
          </div>

          <nav className="sidebar-nav" aria-label="Primary Workspace Navigation">
            {!collapsed && (
              <span className="sidebar-section-label">Workspace</span>
            )}
            {mainNav.map((item) => {
              const Icon = item.icon;
              const active = isPathActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMobile}
                  title={collapsed ? item.label : undefined}
                  className={`sidebar-link ${active ? "active" : ""}`}
                >
                  <Icon size={18} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}

            {!collapsed && (
              <span className="sidebar-section-label">Account</span>
            )}
            {accountNav.map((item) => {
              const Icon = item.icon;
              const active = isPathActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMobile}
                  title={collapsed ? item.label : undefined}
                  className={`sidebar-link ${active ? "active" : ""}`}
                >
                  <Icon size={18} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={logout}
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

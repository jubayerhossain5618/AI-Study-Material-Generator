import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  Upload,
  User,
  X,
} from "lucide-react";
import { showToast } from "../utils/toast";

function Topbar({
  title,
  subtitle,
  search,
  onSearchChange,
  searchPlaceholder = "Search documents or materials...",
  onOpenMobileMenu,
}) {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const [user] = useState(() => {
    try {
      const cached = localStorage.getItem("user_profile");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_profile");
    setDropdownOpen(false);
    showToast("Logged out successfully", "info");
    navigate("/login");
  };

  return (
    <header className="workspace-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-drawer-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-titles">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        {typeof onSearchChange === "function" && (
          <div className="search-box-wrap">
            <Search size={15} className="search-box-icon" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={search || ""}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        <Link to="/upload" className="nav-cta-btn">
          <Upload size={15} />
          <span>Upload</span>
        </Link>

        <div className="profile-dropdown-wrap" ref={dropdownRef}>
          <button
            type="button"
            className="profile-trigger-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-expanded={dropdownOpen}
          >
            <div className="avatar-circle">
              {(user?.name || "S").charAt(0).toUpperCase()}
            </div>
            <ChevronDown size={14} color="#94a3b8" />
          </button>

          {dropdownOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-header">
                <strong>{user?.name || "Student"}</strong>
                <span>{user?.email || ""}</span>
              </div>

              <Link
                to="/profile"
                className="dropdown-item"
                onClick={() => setDropdownOpen(false)}
              >
                <User size={15} /> Profile
              </Link>

              <Link
                to="/profile?tab=settings"
                className="dropdown-item"
                onClick={() => setDropdownOpen(false)}
              >
                <Settings size={15} /> Settings
              </Link>

              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  className="dropdown-item"
                  onClick={() => setDropdownOpen(false)}
                >
                  <Shield size={15} /> Admin Dashboard
                </Link>
              )}

              <button
                type="button"
                className="dropdown-item danger"
                onClick={logout}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;

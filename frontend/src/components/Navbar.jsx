import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

function Navbar() {
  const token = localStorage.getItem("token");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header>
      <nav className="navbar">
        <div className="navbar-inner">
          <BrandLogo to="/" size="md" />

          <div className="nav-links">
            <Link to="/">Home</Link>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About</a>
          </div>

          <div className="nav-actions">
            {token ? (
              <Link to="/dashboard" className="nav-cta-btn">
                Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="nav-login-link">
                  Login
                </Link>
                <Link to="/register" className="nav-cta-btn">
                  Get Started <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-nav-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-nav-drawer">
          <Link to="/" onClick={() => setMobileOpen(false)}>
            Home
          </Link>
          <a href="#features" onClick={() => setMobileOpen(false)}>
            Features
          </a>
          <a href="#how-it-works" onClick={() => setMobileOpen(false)}>
            How It Works
          </a>
          <a href="#about" onClick={() => setMobileOpen(false)}>
            About
          </a>
          {token ? (
            <Link
              to="/dashboard"
              className="nav-cta-btn"
              onClick={() => setMobileOpen(false)}
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                Login
              </Link>
              <Link
                to="/register"
                className="nav-cta-btn"
                onClick={() => setMobileOpen(false)}
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;

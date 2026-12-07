import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";
import BrandLogo from "../components/BrandLogo";
import AuthShowcase3D from "../components/AuthShowcase3D";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 115,
      damping: 16,
    },
  },
};

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password.trim()) {
      showToast("Please enter your email and password.", "error");
      return;
    }

    try {
      setLoading(true);

      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: {
          email: form.email.trim(),
          password: form.password,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.message || "Invalid credentials.", "error");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user_profile",
        JSON.stringify({
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
        })
      );

      showToast(`Welcome back, ${data.name || "Student"}!`, "success");
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      showToast("Unable to connect to the server. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-page">
      {/* LEFT 3D INTERACTIVE SHOWCASE PANEL */}
      <div className="auth-visual-panel">
        <div className="auth-grid-overlay" />
        <div className="auth-visual-glow" />
        <div className="auth-visual-glow-cyan" />

        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ position: "relative", zIndex: 2 }}
        >
          <BrandLogo to="/" size="lg" />
        </motion.div>

        <motion.div
          className="auth-visual-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <span className="auth-status-badge">
              <span className="auth-status-dot" />
              <span>AI Study Workspace Online • Gemini Engine</span>
            </span>
          </motion.div>

          <motion.h1 variants={itemVariants}>
            Your intelligent{" "}
            <span className="gradient-text">study workspace</span> awaits.
          </motion.h1>

          <motion.p variants={itemVariants} style={{ marginBottom: "10px" }}>
            Pick up right where you left off. Hover or move your cursor over the
            3D workspace preview below.
          </motion.p>

          {/* INTERACTIVE 3D HOLOGRAPHIC SHOWCASE */}
          <motion.div variants={itemVariants}>
            <AuthShowcase3D variant="login" />
          </motion.div>
        </motion.div>

        <motion.div
          className="auth-visual-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <div className="auth-trust-pills">
            <span>
              <Zap size={13} color="#35c5e8" /> Instant Generation
            </span>
            <span>
              <ShieldCheck size={13} color="#a78bfa" /> JWT Protected
            </span>
            <span>
              <CheckCircle2 size={13} color="#10b981" /> Cloud Synced
            </span>
          </div>
          <div className="auth-copyright">
            © 2026 AI Study Material Generator
          </div>
        </motion.div>
      </div>

      {/* RIGHT FORM PANEL */}
      <div className="auth-form-panel">
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <div className="bento-glow-line" />

          <div style={{ marginBottom: "18px" }}>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "13px",
                color: "var(--text-secondary)",
                fontWeight: 600,
              }}
            >
              <ArrowLeft size={14} /> Back to Home
            </Link>
          </div>

          <h2>Welcome back</h2>
          <p className="auth-sub">Sign in to your StudyGen AI account</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-left-icon" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  placeholder="you@university.edu"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-left-icon" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  style={{ paddingRight: "42px" }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ marginTop: "6px", width: "100%", height: "44px" }}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-footer-text">
            Don't have an account? <Link to="/register">Create one free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default Login;

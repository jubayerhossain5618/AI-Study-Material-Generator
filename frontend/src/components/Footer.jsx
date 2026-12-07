import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Bot,
  CheckCircle2,
  FileText,
  FolderOpen,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Lock,
  Settings,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  User,
} from "lucide-react";
import BrandLogo from "./BrandLogo";

function Footer() {
  const token = localStorage.getItem("token");

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer">
      <div className="footer-glow-line" />
      <div className="footer-ambient-glow" />

      <motion.div
        className="footer-inner"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {/* COLUMN 1: BRAND & LIVE SYSTEM STATUS */}
        <div className="footer-brand-col">
          <BrandLogo to="/" size="lg" />

          <p className="footer-desc">
            Transform lecture PDFs, DOCX notes, and textbooks into structured
            AI summaries, interactive 3D flashcards, auto-graded MCQs, quizzes,
            and a 24/7 document-grounded AI Study Tutor.
          </p>

          <div className="footer-status-pill">
            <span className="footer-status-dot" />
            <span>All AI Systems Operational • Gemini Engine</span>
          </div>

          <div className="footer-tech-badges">
            <span>
              <FileText size={12} /> PDF • DOCX • TXT
            </span>
            <span>
              <ShieldCheck size={12} /> 100% Source Grounded
            </span>
            <span>
              <Lock size={12} /> JWT Secured
            </span>
          </div>
        </div>

        {/* COLUMN 2: AI LEARNING SUITE */}
        <div className="footer-col">
          <h4>AI Learning Suite</h4>
          <Link to="/summary" className="footer-nav-link">
            <FileText size={14} />
            <span>AI Summary Generator</span>
          </Link>
          <Link to="/mcq" className="footer-nav-link">
            <CheckCircle2 size={14} />
            <span>Interactive MCQ Practice</span>
          </Link>
          <Link to="/flashcards" className="footer-nav-link">
            <Layers size={14} />
            <span>3D Flip Flashcards</span>
          </Link>
          <Link to="/quiz" className="footer-nav-link">
            <GraduationCap size={14} />
            <span>Multi-Level Quiz Engine</span>
          </Link>
          <Link to="/chatbot" className="footer-nav-link">
            <Bot size={14} />
            <span>24/7 AI Chat Tutor</span>
          </Link>
        </div>

        {/* COLUMN 3: WORKSPACE & ACCOUNT */}
        <div className="footer-col">
          <h4>Workspace</h4>
          <Link to="/dashboard" className="footer-nav-link">
            <LayoutDashboard size={14} />
            <span>Overview Dashboard</span>
          </Link>
          <Link to="/upload" className="footer-nav-link">
            <FolderOpen size={14} />
            <span>My Documents & Upload</span>
          </Link>
          <Link to="/profile" className="footer-nav-link">
            <User size={14} />
            <span>User Profile</span>
          </Link>
          <Link to="/profile?tab=settings" className="footer-nav-link">
            <Settings size={14} />
            <span>Account & Security</span>
          </Link>
          <a href="#features" className="footer-nav-link">
            <Sparkles size={14} />
            <span>Platform Features</span>
          </a>
        </div>

        {/* COLUMN 4: QUICK LAUNCH CARD */}
        <div className="footer-col">
          <h4>Start Studying</h4>
          <div className="footer-launch-card">
            <div className="footer-launch-badge">
              <Sparkles size={13} color="#35c5e8" />
              <span>Instant AI Generation</span>
            </div>
            <h5>Turn your next lecture file into an active study set</h5>
            <p>
              Upload any study document and generate summaries, flashcards, and
              quizzes in seconds.
            </p>
            <Link
              to={token ? "/upload" : "/register"}
              className="footer-launch-btn"
            >
              <UploadCloud size={15} />
              <span>{token ? "Upload Document" : "Get Started Free"}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </motion.div>

      {/* BOTTOM BAR */}
      <div className="footer-bottom">
        <div className="footer-bottom-left">
          <span>
            © 2026 <strong>AI Study Material Generator</strong> (CSE4104-7C-T03).
            All rights reserved.
          </span>
        </div>

        <div className="footer-bottom-right">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#tools">AI Tools</a>
          <a href="#about">Why Choose Us</a>

          <button
            type="button"
            className="back-to-top-btn"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
          >
            <span>Top</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

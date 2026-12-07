import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FileText,
  GraduationCap,
  Layers,
  Sparkles,
  UploadCloud,
} from "lucide-react";

const TYPING_PHRASES = [
  "Powered by Google Gemini AI",
  "Instant Summaries & 3D Flashcards",
  "Auto-Graded MCQs & Smart Quizzes",
  "24/7 Document-Aware AI Study Tutor",
];

const FLOATING_ORBS = [
  {
    icon: FileText,
    label: "PDF • DOCX",
    posClass: "orb-pos-1",
    colorClass: "orb-violet",
    delay: 0,
  },
  {
    icon: Sparkles,
    label: "AI Summary",
    posClass: "orb-pos-2",
    colorClass: "orb-cyan",
    delay: 0.4,
  },
  {
    icon: Layers,
    label: "3D Cards",
    posClass: "orb-pos-3",
    colorClass: "orb-indigo",
    delay: 0.8,
  },
  {
    icon: CheckCircle2,
    label: "Auto MCQ",
    posClass: "orb-pos-4",
    colorClass: "orb-blue",
    delay: 0.25,
  },
  {
    icon: Bot,
    label: "AI Tutor",
    posClass: "orb-pos-5",
    colorClass: "orb-emerald",
    delay: 0.65,
  },
  {
    icon: GraduationCap,
    label: "Smart Quiz",
    posClass: "orb-pos-6",
    colorClass: "orb-purple",
    delay: 1.0,
  },
];

function Hero() {
  const token = localStorage.getItem("token");

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = TYPING_PHRASES[phraseIndex];
    const typeSpeed = isDeleting ? 32 : 65;

    const timer = setTimeout(() => {
      if (!isDeleting && displayedText.length < currentPhrase.length) {
        setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
      } else if (!isDeleting && displayedText.length === currentPhrase.length) {
        setTimeout(() => setIsDeleting(true), 1800);
      } else if (isDeleting && displayedText.length > 0) {
        setDisplayedText(currentPhrase.slice(0, displayedText.length - 1));
      } else if (isDeleting && displayedText.length === 0) {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % TYPING_PHRASES.length);
      }
    }, typeSpeed);

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, phraseIndex]);

  return (
    <section className="hero-cinematic">
      {/* Subtle futuristic matrix dot backdrop & glowing diagonal energy beam */}
      <div className="hero-matrix-bg" aria-hidden="true" />
      <div className="hero-radial-spotlight" aria-hidden="true" />
      <div className="hero-diagonal-beam" aria-hidden="true" />

      {/* CENTERED HERO COPY & PILL CTA */}
      <motion.div
        className="hero-center-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="hero-eyebrow">
          <Sparkles size={14} className="eyebrow-sparkle" />
          <span className="typing-text">{displayedText}</span>
          <span className="typing-cursor" aria-hidden="true" />
        </span>

        <h1 className="hero-cinematic-title">
          <span className="hero-line-white">Turn Your Documents Into</span>
          <span className="hero-line-accent">Smarter Learning.</span>
        </h1>

        <p className="hero-cinematic-subtitle">
          Transform your lecture PDFs, DOCX notes, and textbooks into
          AI-powered summaries, interactive quizzes, 3D flashcards, and a
          personalized Gemini AI study tutor.
        </p>

        <div className="hero-cinematic-actions">
          <Link
            to={token ? "/dashboard" : "/register"}
            className="hero-pill-cta"
          >
            <span>
              {token ? "Open Study Workspace" : "Start Learning for Free"}
            </span>
            <span className="hero-pill-arrow">
              <ArrowRight size={16} />
            </span>
          </Link>

          <a href="#features" className="hero-pill-secondary">
            Explore Features
          </a>
        </div>
      </motion.div>

      {/* FUTURISTIC VISUAL STAGE: HOLOGRAPHIC RINGS + FLOATING ORBS + WORKSPACE PREVIEW */}
      <div className="hero-visual-stage">
        {/* Concentric Glowing Holographic Pulse Rings */}
        <div className="hero-holo-rings" aria-hidden="true">
          <span className="holo-ring r1" />
          <span className="holo-ring r2" />
          <span className="holo-ring r3" />
          <span className="holo-core-glow" />
        </div>

        {/* 6 Floating 3D Spherical Feature Orbs */}
        {FLOATING_ORBS.map((orb) => {
          const Icon = orb.icon;
          return (
            <motion.div
              key={orb.label}
              className={`hero-float-orb ${orb.posClass} ${orb.colorClass}`}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, -12, 0],
              }}
              transition={{
                opacity: { duration: 0.5, delay: 0.2 + orb.delay * 0.4 },
                scale: { duration: 0.5, delay: 0.2 + orb.delay * 0.4 },
                y: {
                  duration: 3.6 + orb.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: orb.delay,
                },
              }}
              whileHover={{ scale: 1.15 }}
              title={orb.label}
            >
              <div className="orb-sphere-glint" aria-hidden="true" />
              <Icon size={22} />
              <span className="orb-tooltip">{orb.label}</span>
            </motion.div>
          );
        })}

        {/* Centered Interactive Workspace Showcase Window */}
        <motion.div
          className="hero-center-showcase"
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="product-window hero-center-window">
            <div className="window-header">
              <div className="window-dots">
                <span className="window-dot r" />
                <span className="window-dot y" />
                <span className="window-dot g" />
              </div>
              <span className="window-label">
                AI Study Workspace — Lecture_Notes.pdf
              </span>
              <span className="window-live-pill">
                <span className="live-dot cyan" /> Live AI
              </span>
            </div>

            <div className="window-body">
              <div className="preview-stat-strip">
                <div className="preview-mini-stat">
                  <span>Source Parsed</span>
                  <strong>4,280 words</strong>
                </div>
                <div className="preview-mini-stat">
                  <span>3D Flashcards</span>
                  <strong>15 Cards</strong>
                </div>
                <div className="preview-mini-stat">
                  <span>MCQ Accuracy</span>
                  <strong>9 / 10</strong>
                </div>
              </div>

              <div className="hero-preview-grid-2">
                <div className="preview-module-row">
                  <div className="preview-icon-box">
                    <FileText size={18} />
                  </div>
                  <div className="preview-module-info">
                    <strong>AI Summary</strong>
                    <p>Key concepts & exam bullets</p>
                  </div>
                  <span className="preview-badge">Ready</span>
                </div>

                <div className="preview-module-row">
                  <div className="preview-icon-box blue">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="preview-module-info">
                    <strong>Interactive MCQ</strong>
                    <p>Instant grading & logic</p>
                  </div>
                  <span className="preview-badge">Live</span>
                </div>

                <div className="preview-module-row">
                  <div className="preview-icon-box cyan">
                    <Layers size={18} />
                  </div>
                  <div className="preview-module-info">
                    <strong>3D Flashcards</strong>
                    <p>Flip cards & mastery bar</p>
                  </div>
                  <span className="preview-badge">3D Deck</span>
                </div>

                <div className="preview-module-row">
                  <div className="preview-icon-box">
                    <Bot size={18} />
                  </div>
                  <div className="preview-module-info">
                    <strong>AI Chat Tutor</strong>
                    <p>Ask your lecture notes</p>
                  </div>
                  <span className="preview-badge">24/7</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* BOTTOM CAPABILITY STRIP */}
      <motion.div
        className="hero-bottom-strip"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
      >
        <div className="hero-strip-item">
          <UploadCloud size={16} color="#35c5e8" />
          <span>
            <strong>PDF • DOCX • TXT</strong> Multi-format parsing
          </span>
        </div>
        <div className="hero-strip-divider" />
        <div className="hero-strip-item">
          <Sparkles size={16} color="#a78bfa" />
          <span>
            <strong>5 AI Study Modes</strong> Summary, MCQ, Cards, Quiz & Tutor
          </span>
        </div>
        <div className="hero-strip-divider" />
        <div className="hero-strip-item">
          <CheckCircle2 size={16} color="#10b981" />
          <span>
            <strong>100% Source Grounded</strong> Strictly based on your files
          </span>
        </div>
      </motion.div>
    </section>
  );
}

export default Hero;

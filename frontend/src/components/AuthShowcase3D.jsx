import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  FileText,
  GraduationCap,
  Layers,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";

function AuthShowcase3D({ variant = "register" }) {
  const stageRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [12, -12]), {
    stiffness: 150,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-14, 14]), {
    stiffness: 150,
    damping: 18,
  });

  const handleMouseMove = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const isRegister = variant === "register";

  const cards = isRegister
    ? [
        {
          icon: UploadCloud,
          step: "Step 01",
          title: "Upload PDF, DOCX & TXT",
          subtitle: "Instant multi-format parsing",
          accent: "cyan",
          posClass: "card3d-pos-tl",
        },
        {
          icon: Layers,
          step: "Step 02",
          title: "Summaries & 3D Cards",
          subtitle: "Active recall study engines",
          accent: "violet",
          posClass: "card3d-pos-tr",
        },
        {
          icon: Bot,
          step: "Step 03",
          title: "24/7 AI Study Tutor",
          subtitle: "100% source-grounded chat",
          accent: "blue",
          posClass: "card3d-pos-bottom",
        },
      ]
    : [
        {
          icon: FileText,
          step: "Synced",
          title: "Instant Summaries",
          subtitle: "Structured revision notes",
          accent: "violet",
          posClass: "card3d-pos-tl",
        },
        {
          icon: CheckCircle2,
          step: "9 / 10",
          title: "Auto-Graded MCQs",
          subtitle: "Live score & explanations",
          accent: "cyan",
          posClass: "card3d-pos-tr",
        },
        {
          icon: GraduationCap,
          step: "Active",
          title: "3D Decks & AI Tutor",
          subtitle: "Pick up where you left off",
          accent: "blue",
          posClass: "card3d-pos-bottom",
        },
      ];

  return (
    <div
      className="auth3d-scene-outer"
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        className="auth3d-tilt-stage"
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {/* DEPTH LAYER 1: Bespoke Cinema4D 3D Neural Orb & Floating Cards Artwork */}
        <motion.div
          className="auth3d-artwork-wrap"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <img
            src="/auth-3d-showcase.jpg"
            alt="3D AI Study Material Generator Workspace"
            className="auth3d-artwork-img"
          />
        </motion.div>

        {/* Floating Zero Hallucination Pill anchored cleanly at bottom-left */}
        <div className="auth3d-front-pill auth3d-pill-bl">
          <ShieldCheck size={13} color="#10b981" />
          <span>Zero Hallucination • Gemini AI</span>
        </div>

        {/* DEPTH LAYER 2: 3 Floating 3D Perspective Glass Cards */}
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              className={`auth3d-float-card ${card.posClass} accent-${card.accent}`}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, idx % 2 === 0 ? -6 : 6, 0],
              }}
              transition={{
                opacity: { duration: 0.45, delay: 0.12 * idx },
                scale: { duration: 0.45, delay: 0.12 * idx },
                y: {
                  duration: 3.8 + idx * 0.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: idx * 0.3,
                },
              }}
              whileHover={{ scale: 1.06 }}
            >
              <div className="auth3d-card-glint" aria-hidden="true" />
              <div className={`auth3d-card-icon ${card.accent}`}>
                <Icon size={17} />
              </div>
              <div className="auth3d-card-text">
                <div className="auth3d-card-head">
                  <strong>{card.title}</strong>
                  <span className="auth3d-step-chip">{card.step}</span>
                </div>
                <span>{card.subtitle}</span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="auth3d-engine-dock">
        <span className="dock-pill">📄 Summary</span>
        <span className="dock-pill">✅ Auto-MCQ</span>
        <span className="dock-pill">🃏 3D Cards</span>
        <span className="dock-pill active">🤖 AI Tutor</span>
      </div>
    </div>
  );
}

export default AuthShowcase3D;

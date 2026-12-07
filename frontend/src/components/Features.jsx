import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  FileText,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Volume2,
  Zap,
} from "lucide-react";
import FeaturesCarousel3D from "./FeaturesCarousel3D";
import WhyChooseSlider3D from "./WhyChooseSlider3D";

const sectionHeaderVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const cardContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 28, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 110,
      damping: 16,
    },
  },
};

function Features() {
  const token = localStorage.getItem("token");

  const featuresOverview = [
    {
      icon: FileText,
      title: "AI Summary Generator",
      desc: "Condense dense chapters into concise overviews, exam bullet points, or structured key definitions.",
      badge: "Instant Notes",
      theme: "violet",
    },
    {
      icon: CheckCircle2,
      title: "Interactive MCQ Practice",
      desc: "Generate multiple-choice questions with instant answer validation, live scoring, and explanations.",
      badge: "Auto-Graded",
      theme: "blue",
    },
    {
      icon: Layers,
      title: "3D Flip Flashcards",
      desc: "Master terminology and concepts with smooth 3D card flips, deck shuffling, and mastery tracking.",
      badge: "3D Recall",
      theme: "cyan",
    },
    {
      icon: GraduationCap,
      title: "Multi-Level Quiz Generator",
      desc: "Test your readiness with Easy, Medium, and Hard questions complete with model answers.",
      badge: "Exam Prep",
      theme: "indigo",
    },
    {
      icon: Bot,
      title: "Contextual AI Chat Tutor",
      desc: "Ask follow-up questions and get clear explanations strictly grounded in your uploaded document.",
      badge: "24/7 Tutor",
      theme: "teal",
    },
    {
      icon: UploadCloud,
      title: "Multi-Format Document Library",
      desc: "Upload PDF, DOCX, and TXT files with automatic text extraction and organized workspace history.",
      badge: "PDF • DOCX • TXT",
      theme: "royal",
    },
  ];

  const howItWorks = [
    {
      step: "Step 01",
      title: "Upload Your Study Material",
      desc: "Drop any PDF, Word DOCX, or TXT lecture file into your private workspace for instant text extraction.",
      metric: "< 2s parsing",
    },
    {
      step: "Step 02",
      title: "Choose an AI Learning Mode",
      desc: "Select Summary, MCQs, 3D Flashcards, Quiz, or AI Chat Tutor and tailor difficulty or style.",
      metric: "5 AI engines",
    },
    {
      step: "Step 03",
      title: "Practice, Track & Master",
      desc: "Practice interactively with instant feedback, review saved history, or export clean notes.",
      metric: "100% synced",
    },
  ];

  const whyChooseUs = [
    {
      icon: ShieldCheck,
      title: "Strictly Source-Grounded AI",
      desc: "Responses and questions are generated directly from your uploaded materials to minimize off-topic drift.",
      visualType: "grounded",
    },
    {
      icon: Zap,
      title: "Built for Deep Focus",
      desc: "A calm midnight-navy workspace engineered for long evening and exam-week study sessions.",
      visualType: "focus",
    },
    {
      icon: BookOpen,
      title: "Active Recall Workflow",
      desc: "Move beyond passive reading by combining summaries, interactive MCQs, and 3D flashcards in one place.",
      visualType: "workflow",
    },
  ];

  return (
    <>
      {/* 2. FEATURES OVERVIEW — 3D ORBITAL CAROUSEL */}
      <section className="landing-section features-3d-section" id="features">
        <motion.div
          className="section-head"
          variants={sectionHeaderVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <span className="section-tag">Features Overview</span>
          <h2>Everything you need to study smarter</h2>
          <p>
            A complete suite of AI-powered study tools designed to turn static
            documents into active learning sessions.
          </p>
        </motion.div>

        <FeaturesCarousel3D items={featuresOverview} />
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="landing-section" id="how-it-works">
        <motion.div
          className="section-head"
          variants={sectionHeaderVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <span className="section-tag">How It Works</span>
          <h2>From raw notes to exam readiness in 3 steps</h2>
          <p>
            No complex setup. Upload your course materials and start practicing
            in seconds.
          </p>
        </motion.div>

        <motion.div
          className="grid-3 steps-animated-grid"
          variants={cardContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {howItWorks.map((step, index) => (
            <motion.div
              className="saas-card animated-bento-card step-bento-card"
              key={step.step}
              variants={cardItemVariants}
              whileHover={{ y: -8, scale: 1.015 }}
            >
              <div className="bento-glow-line" />
              <div className="bento-card-top">
                <span className="step-badge">{step.step}</span>
                <span className="step-metric-pill">{step.metric}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              <div className="step-progress-track">
                <motion.div
                  className="step-progress-bar"
                  initial={{ width: "0%" }}
                  whileInView={{ width: `${(index + 1) * 33.3}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.2 + index * 0.15 }}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* 4. AI-POWERED LEARNING TOOLS */}
      <section className="landing-section" id="tools">
        <motion.div
          className="section-head"
          variants={sectionHeaderVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <span className="section-tag">AI-Powered Learning Tools</span>
          <h2>Designed for every stage of exam preparation</h2>
          <p>
            Switch seamlessly between high-level comprehension, memorization,
            and self-testing.
          </p>
        </motion.div>

        <motion.div
          className="grid-2"
          variants={cardContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* LEFT SHOWCASE CARD */}
          <motion.div
            className="saas-card animated-bento-card showcase-bento"
            variants={cardItemVariants}
            whileHover={{ y: -8, scale: 1.01 }}
          >
            <div className="bento-glow-line" />
            <div className="bento-ambient-orb orb-violet" />

            <div className="bento-card-top">
              <div className="saas-card-icon animated-icon-box">
                <Sparkles size={21} />
              </div>
              <span className="bento-live-badge">
                <span className="live-dot" /> Multi-Mode Synthesis
              </span>
            </div>

            <h3>Distraction-Free Reading & Recall</h3>
            <p>
              Generate clean summaries with optional topic focus, copy or
              download study sheets, and use built-in voice read-aloud for
              auditory revision.
            </p>

            {/* Animated Interactive Micro-UI Preview */}
            <div className="bento-micro-ui">
              <div className="micro-ui-header">
                <span className="micro-ui-title">
                  <FileText size={13} /> Chapter_04_Summary.md
                </span>
                <div className="micro-voice-pill">
                  <Volume2 size={13} />
                  <div className="waveform-bars">
                    <span className="wave-bar b1" />
                    <span className="wave-bar b2" />
                    <span className="wave-bar b3" />
                    <span className="wave-bar b4" />
                  </div>
                  <span>Voice Active</span>
                </div>
              </div>

              <div className="micro-summary-lines">
                <div className="micro-line-row">
                  <span className="micro-bullet cyan" />
                  <motion.div
                    className="micro-skeleton-bar"
                    initial={{ width: "45%" }}
                    whileInView={{ width: "88%" }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      repeatType: "reverse",
                      ease: "easeInOut",
                    }}
                  />
                </div>
                <div className="micro-line-row">
                  <span className="micro-bullet violet" />
                  <motion.div
                    className="micro-skeleton-bar"
                    initial={{ width: "72%" }}
                    whileInView={{ width: "60%" }}
                    transition={{
                      duration: 2.1,
                      repeat: Infinity,
                      repeatType: "reverse",
                      ease: "easeInOut",
                    }}
                  />
                </div>
              </div>

              <div className="micro-tag-strip">
                <span className="micro-chip">Key Definitions</span>
                <span className="micro-chip">Exam Bullets</span>
                <span className="micro-chip active">2-Min Overview</span>
              </div>
            </div>
          </motion.div>

          {/* RIGHT SHOWCASE CARD */}
          <motion.div
            className="saas-card animated-bento-card showcase-bento"
            variants={cardItemVariants}
            whileHover={{ y: -8, scale: 1.01 }}
          >
            <div className="bento-glow-line cyan-glow" />
            <div className="bento-ambient-orb orb-cyan" />

            <div className="bento-card-top">
              <div className="saas-card-icon animated-icon-box cyan-icon">
                <Bot size={21} />
              </div>
              <span className="bento-live-badge cyan">
                <span className="live-dot cyan" /> Context-Grounded Chat
              </span>
            </div>

            <h3>Persistent Document-Aware Tutor</h3>
            <p>
              Every uploaded document gets its own dedicated AI Tutor thread
              with quick-prompt suggestions and saved conversation history.
            </p>

            {/* Animated Chat Tutor Micro-UI Preview */}
            <div className="bento-micro-ui">
              <motion.div
                className="micro-chat-user"
                initial={{ opacity: 0.7, x: 6 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                Explain the difference between mitosis and meiosis from Ch. 3?
              </motion.div>

              <motion.div
                className="micro-chat-ai"
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <div className="micro-ai-header">
                  <span className="micro-ai-badge">
                    <Sparkles size={11} /> AI Study Tutor
                  </span>
                  <span className="micro-source-tag">Source: Biology_Ch3.pdf</span>
                </div>
                <p>
                  Mitosis produces 2 identical diploid cells for growth, while
                  meiosis produces 4 genetically distinct haploid gametes...
                </p>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* 5. WHY CHOOSE US / ABOUT — 3D SLIDING COVERFLOW */}
      <section className="landing-section" id="about">
        <motion.div
          className="section-head"
          variants={sectionHeaderVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <span className="section-tag">Why Choose Us</span>
          <h2>Engineered for serious students and educators</h2>
          <p>
            Built with secure JWT authentication, MongoDB persistence, and
            Google Gemini intelligence.
          </p>
        </motion.div>

        <WhyChooseSlider3D items={whyChooseUs} />
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="landing-section">
        <motion.div
          className="cta-banner"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
        >
          <h2>Ready to upgrade your study workflow?</h2>
          <p>
            Create your free account, upload your first document, and generate
            summaries, MCQs, flashcards, and quizzes in seconds.
          </p>
          <Link
            to={token ? "/dashboard" : "/register"}
            className="hero-primary-btn"
          >
            {token ? "Go to Dashboard" : "Start Learning for Free"}{" "}
            <ArrowRight size={17} />
          </Link>
        </motion.div>
      </section>
    </>
  );
}

export default Features;

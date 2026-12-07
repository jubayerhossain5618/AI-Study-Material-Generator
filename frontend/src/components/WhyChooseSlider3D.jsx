import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

function WhyChooseSlider3D({ items }) {
  const [active, setActive] = useState(1); // Start with middle card centered
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const pointerStartX = useRef(null);

  const count = items.length;

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || isPaused || isHovered) return undefined;

    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % count);
    }, 3600);

    return () => clearInterval(timer);
  }, [count, isPaused, isHovered]);

  const goPrev = () => {
    setActive((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setActive((prev) => (prev + 1) % count);
  };

  const getRelativePosition = (index) => {
    // Returns -1 (left), 0 (center), or 1 (right) for 3-card cyclic coverflow
    let diff = (index - active + count) % count;
    if (diff > count / 2) diff -= count;
    return diff;
  };

  const handlePointerDown = (e) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (dx > 45) {
      goPrev();
    } else if (dx < -45) {
      goNext();
    }
  };

  return (
    <div
      className="slider3d-wrapper"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        pointerStartX.current = null;
      }}
    >
      <div className="slider3d-ambient-glow" aria-hidden="true" />

      <div
        className="slider3d-stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {items.map((item, idx) => {
          const Icon = item.icon;
          const pos = getRelativePosition(idx);
          const isCenter = pos === 0;

          const xPercent = pos === 0 ? "0%" : pos < 0 ? "-72%" : "72%";
          const rotateY = pos === 0 ? 0 : pos < 0 ? 28 : -28;
          const scale = isCenter ? 1 : 0.84;
          const opacity = isCenter ? 1 : 0.58;
          const zIndex = isCenter ? 10 : 4;
          const translateZ = isCenter ? 60 : -110;

          return (
            <motion.div
              key={item.title}
              className={`slider3d-card ${isCenter ? "is-center" : "is-side"}`}
              initial={false}
              animate={{
                x: xPercent,
                z: translateZ,
                rotateY,
                scale,
                opacity,
              }}
              transition={{
                type: "spring",
                stiffness: 175,
                damping: 23,
                mass: 0.9,
              }}
              style={{ zIndex }}
              onClick={() => {
                if (!isCenter) setActive(idx);
              }}
            >
              <div className="bento-glow-line" />
              <div className="slider3d-card-header">
                <div className="saas-card-icon animated-icon-box">
                  <Icon size={22} />
                </div>
                <span className="slider3d-index-badge">0{idx + 1} / 0{count}</span>
              </div>

              <h3>{item.title}</h3>
              <p>{item.desc}</p>

              {/* Preserved Micro-UI footers */}
              {item.visualType === "grounded" && (
                <div className="why-micro-footer">
                  <div className="why-meter-head">
                    <span>Source Fidelity</span>
                    <strong style={{ color: "#35c5e8" }}>100% Grounded</strong>
                  </div>
                  <div className="why-meter-track">
                    <motion.div
                      className="why-meter-fill"
                      animate={{ width: isCenter ? "100%" : "45%" }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                    />
                  </div>
                </div>
              )}

              {item.visualType === "focus" && (
                <div className="why-micro-footer">
                  <div className="focus-swatch-row">
                    <span className="focus-swatch s1" title="#080D1A" />
                    <span className="focus-swatch s2" title="#111B33" />
                    <span className="focus-swatch s3" title="#6546E8" />
                    <span className="focus-swatch s4" title="#35C5E8" />
                    <span className="focus-label">Low-glare Midnight Palette</span>
                  </div>
                </div>
              )}

              {item.visualType === "workflow" && (
                <div className="why-micro-footer">
                  <div className="workflow-pipeline">
                    <span className="pipe-node">Summary</span>
                    <span className="pipe-arrow">→</span>
                    <span className="pipe-node">3D Cards</span>
                    <span className="pipe-arrow">→</span>
                    <span className="pipe-node active">Quiz</span>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="carousel3d-controls">
        <button
          type="button"
          className="carousel3d-ctrl-btn"
          onClick={goPrev}
          aria-label="Previous highlight"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="carousel3d-dots" role="tablist" aria-label="Why Choose Us slides">
          {items.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={active === idx}
              aria-label={`Show ${item.title}`}
              className={`carousel3d-dot ${active === idx ? "active" : ""}`}
              onClick={() => setActive(idx)}
            />
          ))}
        </div>

        <button
          type="button"
          className="carousel3d-ctrl-btn"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={isPaused ? "Resume auto-slide" : "Pause auto-slide"}
          title={isPaused ? "Resume auto-slide" : "Pause auto-slide"}
        >
          {isPaused ? <Play size={15} /> : <Pause size={15} />}
        </button>

        <button
          type="button"
          className="carousel3d-ctrl-btn"
          onClick={goNext}
          aria-label="Next highlight"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

export default WhyChooseSlider3D;

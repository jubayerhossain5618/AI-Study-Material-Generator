import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

function FeaturesCarousel3D({ items }) {
  const ringRef = useRef(null);
  const angleRef = useRef(-24); // Start angled like a dramatic 3D showcase
  const targetAngleRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartAngleRef = useRef(0);

  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = items.length;
  const stepAngle = 360 / count;

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 16.67, 3);
      lastTime = now;

      if (targetAngleRef.current !== null) {
        const diff = targetAngleRef.current - angleRef.current;
        if (Math.abs(diff) < 0.15) {
          angleRef.current = targetAngleRef.current;
          targetAngleRef.current = null;
        } else {
          angleRef.current += diff * Math.min(0.12 * dt, 0.35);
        }
      } else if (
        !prefersReduced &&
        !isHoveredRef.current &&
        !isDraggingRef.current &&
        !isPausedRef.current
      ) {
        angleRef.current -= 0.22 * dt;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
      }

      // Compute nearest front card index for indicator dots
      const normalized =
        ((Math.round(-angleRef.current / stepAngle) % count) + count) % count;
      setActiveIndex((prev) => (prev !== normalized ? normalized : prev));

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [count, stepAngle]);

  const rotateBySteps = (deltaSteps) => {
    const base =
      targetAngleRef.current !== null
        ? targetAngleRef.current
        : Math.round(angleRef.current / stepAngle) * stepAngle;
    targetAngleRef.current = base + deltaSteps * stepAngle;
  };

  const focusCard = (index) => {
    const currentNormalized =
      (((-angleRef.current / stepAngle) % count) + count) % count;
    let diff = index - currentNormalized;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    targetAngleRef.current = angleRef.current - diff * stepAngle;
  };

  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    targetAngleRef.current = null;
    dragStartXRef.current = e.clientX;
    dragStartAngleRef.current = angleRef.current;
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    angleRef.current = dragStartAngleRef.current + dx * 0.32;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div className="carousel3d-wrapper">
      {/* Subtle architectural grid backdrop */}
      <div className="carousel3d-grid-bg" aria-hidden="true" />

      {/* Giant scrolling kinetic marquee behind the 3D cards */}
      <div className="carousel3d-marquee" aria-hidden="true">
        <div className="carousel3d-marquee-track">
          <span>
            Everything You Need to{" "}
            <em className="marquee-grad-violet">Study Smarter</em> • Turn
            Documents Into{" "}
            <em className="marquee-grad-cyan">Active Learning</em> • Powered by{" "}
            <em className="marquee-grad-blue">Gemini AI</em> •{" "}
          </span>
          <span>
            Everything You Need to{" "}
            <em className="marquee-grad-violet">Study Smarter</em> • Turn
            Documents Into{" "}
            <em className="marquee-grad-cyan">Active Learning</em> • Powered by{" "}
            <em className="marquee-grad-blue">Gemini AI</em> •{" "}
          </span>
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="carousel3d-stage"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          isDraggingRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="carousel3d-ring" ref={ringRef}>
          {items.map((item, idx) => {
            const Icon = item.icon;
            const rotateY = idx * stepAngle;

            return (
              <div
                key={item.title}
                className={`carousel3d-card theme-${item.theme || idx % 6}`}
                style={{
                  "--card-angle": `${rotateY}deg`,
                }}
                onClick={() => focusCard(idx)}
              >
                <div className="carousel3d-card-sheen" aria-hidden="true" />
                <div className="carousel3d-card-top">
                  <span className="carousel3d-num-pill">
                    Feature 0{idx + 1}
                  </span>
                  <span className="carousel3d-tag-pill">{item.badge}</span>
                </div>

                <div className="carousel3d-icon-badge">
                  <Icon size={22} />
                </div>

                <h3 className="carousel3d-card-title">{item.title}</h3>
                <p className="carousel3d-card-desc">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="carousel3d-controls">
        <button
          type="button"
          className="carousel3d-ctrl-btn"
          onClick={() => rotateBySteps(1)}
          aria-label="Previous feature"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="carousel3d-dots" role="tablist" aria-label="Features">
          {items.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`Focus ${item.title}`}
              className={`carousel3d-dot ${activeIndex === idx ? "active" : ""}`}
              onClick={() => focusCard(idx)}
            />
          ))}
        </div>

        <button
          type="button"
          className="carousel3d-ctrl-btn"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={isPaused ? "Resume rotation" : "Pause rotation"}
          title={isPaused ? "Resume rotation" : "Pause rotation"}
        >
          {isPaused ? <Play size={15} /> : <Pause size={15} />}
        </button>

        <button
          type="button"
          className="carousel3d-ctrl-btn"
          onClick={() => rotateBySteps(-1)}
          aria-label="Next feature"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <p className="carousel3d-hint">
        Drag horizontally, hover to pause, or click any card to bring it forward
      </p>
    </div>
  );
}

export default FeaturesCarousel3D;

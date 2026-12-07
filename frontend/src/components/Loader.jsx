import { Sparkles } from "lucide-react";

function Loader({
  text = "AI is processing your study material...",
  subtext = "Structuring key concepts and generating learning tools",
}) {
  return (
    <div className="ai-loader-container">
      <div className="ai-orb-wrapper">
        <div className="ai-orb-ring" />
        <div className="ai-orb-ring-inner" />
        <div className="ai-orb-core">
          <Sparkles size={22} />
        </div>
      </div>
      <h3 className="ai-loader-title">{text}</h3>
      {subtext && <p className="ai-loader-sub">{subtext}</p>}
      <div className="shimmer-lines">
        <div className="shimmer-line w-90" />
        <div className="shimmer-line w-75" />
        <div className="shimmer-line w-85" />
      </div>
    </div>
  );
}

export default Loader;

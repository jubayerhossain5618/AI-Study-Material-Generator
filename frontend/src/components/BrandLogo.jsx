import { Link } from "react-router-dom";

function BrandLogo({
  to = "/",
  iconOnly = false,
  size = "md",
  onClick,
}) {
  return (
    <Link
      to={to}
      className={`brand brand-lockup brand-${size}`}
      onClick={onClick}
      aria-label="AI Study Material Generator"
    >
      <div className="brand-icon-frame">
        <img
          src="/logo-icon.png"
          alt="AI Study Material Generator Logo"
          className="brand-icon-img"
        />
      </div>

      {!iconOnly && (
        <span className="brand-wordmark">
          <span className="brand-wordmark-primary">AI Study</span>{" "}
          <span className="brand-wordmark-secondary">Material Generator</span>
        </span>
      )}
    </Link>
  );
}

export default BrandLogo;

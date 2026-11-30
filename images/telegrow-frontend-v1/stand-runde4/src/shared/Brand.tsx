import { Link } from "react-router-dom";
import iconUrl from "@/assets/telegrow-icon.svg";
// Original-Bildmarke aus dem Styleguide, nicht nachzeichnen (BRAND.md).
export function CircuitMark({ size = 32 }: { size?: number }) {
  return <img src={iconUrl} width={size} height={size} alt="" aria-hidden="true" draggable={false} />;
}
export function BrandMark({
  className = "",
  size = "md",
  asLink = true,
}: {
  className?: string;
  size?: "sm" | "md";
  asLink?: boolean;
}) {
  const content = (
    <>
      <CircuitMark size={size === "sm" ? 29 : 35} />
      <span>
        Tele<span className="brand-green">Grow</span>
      </span>
    </>
  );
  return asLink ? (
    <Link
      to="/"
      aria-label="TeleGrow Startseite"
      className={`brand-mark ${className}`}
    >
      {content}
    </Link>
  ) : (
    <div className={`brand-mark ${className}`}>{content}</div>
  );
}
export function BrandLockup({ className = "" }: { className?: string }) {
  return <BrandMark asLink={false} className={className} />;
}

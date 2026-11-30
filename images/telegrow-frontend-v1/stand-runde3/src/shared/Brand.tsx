import { Link } from "react-router-dom";
import iconUrl from "@/assets/telegrow-icon.svg";
import logoUrl from "@/assets/telegrow-logo.svg";
import { cn } from "@/utils/cn";

export function BrandMark({
  className,
  size = "md",
  asLink = true,
}: {
  className?: string;
  size?: "sm" | "md";
  asLink?: boolean;
}) {
  const content = (
    <>
      <img
        src={iconUrl}
        alt=""
        className={cn("shrink-0", size === "sm" ? "size-7" : "size-8 sm:size-9")}
        width={36}
        height={36}
      />
      <span
        className={cn(
          "font-exo font-semibold tracking-[-0.025em] text-on-surface",
          size === "sm" ? "text-lg" : "text-xl",
        )}
      >
        Tele<span className="text-primary-container">Grow</span>
      </span>
    </>
  );

  if (!asLink) {
    return <div className={cn("flex items-center gap-2.5", className)}>{content}</div>;
  }

  return (
    <Link
      to="/"
      aria-label="TeleGrow Startseite"
      className={cn("flex min-h-11 items-center gap-2.5 rounded-md", className)}
    >
      {content}
    </Link>
  );
}

export function BrandLockup({ className }: { className?: string }) {
  return (
    <img
      src={logoUrl}
      alt="TeleGrow"
      width={152}
      height={152}
      className={cn("size-32 rounded-xl border border-outline-variant/60 bg-surface-container-lowest object-contain sm:size-36", className)}
    />
  );
}

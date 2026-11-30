import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { MotionConfig, animate, motion, useInView } from "motion/react";
import { useReducedMotion } from "@/shared/useReducedMotion";
import { useLocation } from "react-router-dom";

export function useMotionSettings() {
  const reduced = useReducedMotion() ?? false;
  return { reduced };
}

/** CSS is the source of truth for both the UI and SVG motion timings. */
export function motionDuration(
  token: "fast" | "page" | "reveal" | "number" | "draw",
): number {
  if (typeof document === "undefined") return 0;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(`--motion-${token}`)
    .trim();
  return raw.endsWith("ms") ? parseFloat(raw) / 1000 : parseFloat(raw) || 0;
}

export function instrumentSpring() {
  const styles = getComputedStyle(document.documentElement);
  return {
    type: "spring" as const,
    stiffness: parseFloat(styles.getPropertyValue("--spring-stiffness")),
    damping: parseFloat(styles.getPropertyValue("--spring-damping")),
    mass: parseFloat(styles.getPropertyValue("--spring-mass")),
  };
}

export function MotionSystem({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const { reduced } = useMotionSettings();
  const world = pathname.startsWith("/app")
    ? "app"
    : pathname.startsWith("/admin")
      ? "admin"
      : pathname.startsWith("/kitchen")
        ? "kitchen"
        : "public";

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-entered", "true");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.04, rootMargin: "0px 0px -18px 0px" },
    );

    const register = () => {
      element
        .querySelectorAll<HTMLElement>(
          "main section, main .material-surface, [data-reveal]",
        )
        .forEach((node) => {
          if (
            seen.has(node) ||
            node.closest(".hero-stage") ||
            node.closest("[aria-busy=true]")
          )
            return;
          seen.add(node);
          const siblings = node.parentElement
            ? Array.from(node.parentElement.children)
            : [];
          node.style.setProperty(
            "--enter-index",
            String(Math.min(siblings.indexOf(node), 5)),
          );
          node.setAttribute("data-reveal-ready", "true");
          observer.observe(node);
        });
    };
    register();
    const mutations = new MutationObserver(register);
    mutations.observe(element, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  return (
    // A single native media-query hook gates both CSS and Motion, including value updates.
    <MotionConfig
      isStatic={reduced}
      reducedMotion="never"
      transition={instrumentSpring()}
    >
      <div ref={root} className={`world world-${world}`}>
        <motion.div
          key={pathname}
          className="route-stage"
          initial={reduced ? false : { opacity: 0.7 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : motionDuration("page") }}
        >
          {children}
        </motion.div>
      </div>
    </MotionConfig>
  );
}

export function AnimatedNumber({
  value,
  digits = 0,
  className,
  frozen = false,
}: {
  value: number;
  digits?: number;
  className?: string;
  frozen?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.3 });
  const { reduced } = useMotionSettings();
  const previous = useRef(value);
  const hasPlayed = useRef(false);
  const [pulsing, setPulsing] = useState(false);
  const formatter = new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: digits,
  });
  const finalValue = formatter.format(value);

  useEffect(() => {
    if (!visible || !ref.current) return;
    const target = ref.current;
    if (reduced || frozen) {
      target.textContent = finalValue;
      previous.current = value;
      hasPlayed.current = true;
      return;
    }
    const first = !hasPlayed.current;
    const from = first ? 0 : previous.current;
    hasPlayed.current = true;
    previous.current = value;
    if (!first && from !== value) setPulsing(true);
    const control = animate(from, value, {
      duration: motionDuration("number"),
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (current) => {
        target.textContent = formatter.format(current);
      },
      onComplete: () => {
        target.textContent = finalValue;
        setPulsing(false);
      },
    });
    return () => control.stop();
    // Formatting is derived entirely from the real value and the locale.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, value, digits, reduced, frozen, finalValue]);

  return (
    <span
      className={`animated-number ${pulsing ? "number-pulse" : ""} ${className ?? ""}`}
      style={{ "--number-width": `${finalValue.length}ch` } as CSSProperties}
    >
      <span className="sr-only">{finalValue}</span>
      <span ref={ref} aria-hidden="true">
        {finalValue}
      </span>
    </span>
  );
}

export function DrawPath({
  d,
  className,
  delay = 0,
  fill = "none",
  ...props
}: {
  d: string;
  className?: string;
  delay?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: "round" | "butt" | "square";
  strokeDasharray?: string;
}) {
  const { reduced } = useMotionSettings();
  if (reduced)
    return <path d={d} className={className} fill={fill} {...props} />;
  return (
    <motion.path
      d={d}
      className={className}
      fill={fill}
      initial={{ pathLength: 0, opacity: 0 }}
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{
        duration: motionDuration("draw"),
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      {...props}
    />
  );
}

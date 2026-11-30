import { Component, Suspense, lazy, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useMotionSettings } from "@/shared/motion";

const LiveChamber = lazy(() => import("./MeasurementChamber"));

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** The stand-in uses the same mechanical silhouette and never needs a GPU. */
function ChamberStill() {
  const id = useId().replace(/:/g, "");
  const rings = Array.from({ length: 21 }, (_, index) => {
    const r = 11 + index * 5.2;
    const points = Array.from({ length: 101 }, (__, step) => {
      const angle = step / 100 * Math.PI * 2;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = Math.sin(x * .018) * Math.cos(z * .024) * 36 + Math.cos(z * .035) * 9;
      return `${310 + x + z * .52},${294 + z * .38 - y}`;
    });
    return <polyline key={index} points={points.join(" ")} fill="none" stroke="#8ef9b4" strokeWidth=".8" opacity={.22 + index / 60} />;
  });
  return (
    <svg className="hero-fallback" viewBox="0 0 620 600" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-halo`}><stop stopColor="#6bac6d" stopOpacity=".16" /><stop offset="1" stopColor="#0e1514" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#475448" /><stop offset=".4" stopColor="#19271b" /><stop offset="1" stopColor="#0a120d" /></linearGradient>
        <linearGradient id={`${id}-glass`}><stop stopColor="#9cf4bc" stopOpacity=".05" /><stop offset=".5" stopColor="#9cf4bc" stopOpacity=".005" /><stop offset="1" stopColor="#9cf4bc" stopOpacity=".07" /></linearGradient>
      </defs>
      <ellipse cx="310" cy="330" rx="290" ry="270" fill={`url(#${id}-halo)`} />
      <g stroke="#5d756044" strokeWidth=".6">
        {Array.from({ length: 11 }, (_, n) => <path key={n} d={`M${40 + n * 40} 450l210 -115 M${100 + n * 40} 490l-210 -115`} />)}
      </g>
      <ellipse cx="310" cy="442" rx="178" ry="74" fill="#050a0770" />
      <path d="M153 390v24c0 86 314 86 314 0v-24" fill={`url(#${id}-metal)`} stroke="#56715b55" />
      <ellipse cx="310" cy="390" rx="157" ry="61" fill="#1b2b1e" stroke="#91b093" strokeWidth="1" />
      <ellipse cx="310" cy="390" rx="140" ry="54" fill="#111d15" stroke="#97fac0" strokeWidth="1.5" />
      <path d="M169 172v214c0 71 282 71 282 0V172" fill={`url(#${id}-glass)`} stroke="#c4f1c728" />
      <path d="M194 188v207 M426 188v207 M310 116v208" stroke="#627c65" strokeWidth="4" />
      <path d="M197 188v207 M429 188v207" stroke="#a6ffc0" strokeWidth="1.2" />
      {rings}
      <path d="M310 165v220" stroke="#92ffc2" strokeWidth="1" opacity=".6" />
      <circle cx="310" cy="264" r="4" fill="#c0ffd2" />
      <path d="M153 150v16c0 81 314 81 314 0v-16" fill={`url(#${id}-metal)`} stroke="#6a856c80" />
      <ellipse cx="310" cy="150" rx="157" ry="61" fill={`url(#${id}-metal)`} stroke="#829480" />
      <ellipse cx="310" cy="150" rx="133" ry="51" fill="#0c1710" stroke="#65856e" />
      <ellipse cx="310" cy="150" rx="115" ry="44" fill="none" stroke="#a1f4b0" strokeWidth=".7" />
      <ellipse cx="310" cy="426" rx="154" ry="58" fill="none" stroke="#7e9f7d" strokeWidth=".5" strokeDasharray="1 7" />
    </svg>
  );
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch { return false; }
}

export function HeroScene() {
  const { reduced } = useMotionSettings();
  const root = useRef<HTMLDivElement>(null);
  const [capable, setCapable] = useState(false);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [mobile, setMobile] = useState(() => matchMedia("(max-width: 639px)").matches);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const frame = requestAnimationFrame(() => setCapable(supportsWebGL()));
    return () => cancelAnimationFrame(frame);
  }, [reduced]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "0px" });
    observer.observe(element);
    const media = matchMedia("(max-width: 639px)");
    const resize = () => setMobile(media.matches);
    const visibility = () => setTabVisible(!document.hidden);
    resize();
    visibility();
    media.addEventListener("change", resize);
    document.addEventListener("visibilitychange", visibility);
    return () => { observer.disconnect(); media.removeEventListener("change", resize); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  const live = capable && !reduced;
  return (
    <div ref={root} className={`hero-scene ${ready && live ? "is-ready" : ""}`} role="img" aria-label="Prozedurale Messkammer mit einem schwebenden Messfeld. Technische Illustration, keine Messdaten." data-scene-state={live ? (visible && tabVisible ? "running" : "paused") : "still"}>
      <ChamberStill />
      {live ? <SceneBoundary onFailure={() => { setCapable(false); setReady(false); }}><Suspense fallback={null}><LiveChamber active={visible && tabVisible} mobile={mobile} onReady={() => setReady(true)} onFailure={() => { setCapable(false); setReady(false); }} /></Suspense></SceneBoundary> : null}
    </div>
  );
}
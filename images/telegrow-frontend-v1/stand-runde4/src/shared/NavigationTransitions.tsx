import { useEffect } from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
export function NavigationTransitions() {
  const navigate = useNavigate();
  useEffect(() => {
    const follow = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (
        !a ||
        a.target ||
        a.hasAttribute("download") ||
        a.getAttribute("href")?.startsWith("#")
      )
        return;
      const url = new URL(a.href);
      if (
        url.origin !== location.origin ||
        (url.pathname === location.pathname && url.search === location.search)
      )
        return;
      if (
        !document.startViewTransition ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      document.startViewTransition(() => {
        flushSync(() => navigate(url.pathname + url.search + url.hash));
      });
    };
    document.addEventListener("click", follow, true);
    return () => document.removeEventListener("click", follow, true);
  }, [navigate]);
  return null;
}

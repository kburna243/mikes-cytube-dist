import { FlaskConical } from "lucide-react";
import { DEMO_NOTICE, IS_DEMO } from "@/api/mode";

export function DemoBanner() {
  if (!IS_DEMO) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-[80] flex min-h-9 items-center justify-center gap-2 border-b border-outline-variant bg-surface-container-high px-3 py-1.5 text-center text-[11px] font-medium leading-5 text-on-surface-variant sm:text-xs"
    >
      <FlaskConical className="size-3.5 shrink-0 text-secondary" aria-hidden="true" />
      <span>{DEMO_NOTICE}</span>
    </div>
  );
}

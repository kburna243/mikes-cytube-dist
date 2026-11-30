import { FlaskConical } from "lucide-react";
import { IS_DEMO } from "@/api/mode";
export function DemoBanner() {
  if (!IS_DEMO) return null;
  return (
    <div className="demo-strip" role="status">
      <FlaskConical size={12} />
      <strong>DEMO-MODUS</strong>
      <span>Beispieldaten. Keine Verbindung zu echten Geräten.</span>
      <span className="demo-local">Lokal entdecken. Sicher ausprobieren.</span>
    </div>
  );
}

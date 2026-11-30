import { useState } from "react";
import { Check, Fan, Lightbulb, RefreshCw, Thermometer, X } from "lucide-react";
import { readDevices, setDeviceState } from "@/api/tents";
import { useApiResource } from "@/api/useApiResource";
import type { DeviceState, TelemetryPoint, Tent } from "@/api/types";
import { Resource } from "@/design/Resource";
import { Modal } from "@/design";
import { formatDecimal } from "@/shared/format";
import { IS_DEMO } from "@/api/mode";

export function TentTwin({
  tent,
  reading,
  offline,
}: {
  tent: Tent;
  reading: TelemetryPoint | null;
  offline: boolean;
}) {
  const resource = useApiResource(() => readDevices(tent.id), [tent.id]);
  const [states, setStates] = useState<DeviceState[] | null>(null);
  const [sensor, setSensor] = useState<"temp" | "rh" | "co2">("temp");
  const [confirm, setConfirm] = useState<DeviceState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const devices = states ?? resource.data ?? [];
  const light = devices.find((d) => d.name.toLowerCase().includes("licht"));
  const fan = devices.find((d) => d.name.toLowerCase().includes("abluft"));
  const values = {
    temp: { label: "Temperatursensor", unit: "°C" },
    rh: { label: "Feuchtesensor", unit: "%" },
    co2: { label: "CO2-Sensor", unit: "ppm" },
  };
  const apply = async () => {
    if (!confirm) return;
    setBusy(true);
    setError("");
    try {
      const result = await setDeviceState(tent.id, confirm.id, !confirm.on);
      setStates(result);
      setNote(
        `${confirm.name}: Zustand durch erneutes Lesen bestätigt${IS_DEMO ? " (Simulation)" : ""}.`,
      );
      setConfirm(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Schalten fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };
  const selectedValue = offline ? null : reading?.[sensor];
  return (
    <section className="panel twin-panel">
      <div className="panel-head">
        <div>
          <p className="panel-kicker">DIGITALER ZWILLING</p>
          <h2>{tent.name}</h2>
        </div>
        <span className="twin-label">SCHEMATISCH</span>
      </div>
      <div className="twin-scene">
        <svg
          viewBox="0 0 390 315"
          role="img"
          aria-label={`Schematisches Zelt mit Licht oben, Abluft rechts und Sensoren im Innenraum. ${values[sensor].label}: ${selectedValue == null ? "keine Angabe" : `${selectedValue} ${values[sensor].unit}`}. Geräte und Sensoren sind darunter bedienbar.`}
        >
          <defs>
            <linearGradient id="tent-wall" x1="0" x2="1">
              <stop stopColor="#263a2e" />
              <stop offset="1" stopColor="#111d16" />
            </linearGradient>
            <linearGradient id="light-cone" x1="0" y1="0" x2="0" y2="1">
              <stop
                stopColor="#a9ffd1"
                stopOpacity={light?.on ? ".19" : ".025"}
              />
              <stop offset="1" stopColor="#a9ffd1" stopOpacity="0" />
            </linearGradient>
            <pattern
              id="tent-grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 0H20V20"
                fill="none"
                stroke="#88b793"
                strokeOpacity=".05"
              />
            </pattern>
          </defs>
          <rect width="390" height="315" fill="url(#tent-grid)" />
          <path
            d="M94 69L239 37L305 75V249L157 285L94 244Z"
            fill="#0d1711"
            stroke="#62866c"
            strokeWidth="1.5"
          />
          <path
            d="M239 37V213L305 249V75Z"
            fill="url(#tent-wall)"
            stroke="#4f6e56"
          />
          <path
            d="M94 69L157 107L305 75M157 107V285M94 244L239 213L305 249"
            fill="none"
            stroke="#7b9c80"
            strokeWidth="1.1"
          />
          <path
            d="M94 69V244M239 37V213M157 107V285M305 75V249"
            stroke="#a2b7a1"
            strokeOpacity=".6"
            strokeWidth="3"
          />
          <path
            d="M126 105L156 87L258 69L277 87L174 112Z"
            fill="#2b3e31"
            stroke="#a7c7ac"
            strokeWidth="1"
          />
          <path
            d="M141 104L263 80M153 110L275 86"
            stroke={light?.on ? "#c4ffdb" : "#70967a"}
            strokeWidth="2.3"
          />
          <path d="M151 110L262 86L286 243L141 270Z" fill="url(#light-cone)" />
          <path
            d="M152 97V66M259 77V50"
            stroke="#88a78c"
            strokeWidth=".8"
            strokeDasharray="2 2"
          />
          <g
            className={fan?.on ? "fan-spinning" : ""}
            style={{ transformOrigin: "277px 120px" }}
          >
            <circle cx="277" cy="120" r="20" fill="#14241a" stroke="#789c7b" />
            <path
              d="M277 120C258 121 260 101 274 105ZM277 120C281 101 297 112 289 125ZM277 120C293 134 276 144 269 132ZM277 120C262 132 251 118 264 111Z"
              fill="#5a8062"
            />
            <circle cx="277" cy="120" r="4" fill="#bdd7bf" />
          </g>
          <path
            d="M277 100V81L318 71"
            fill="none"
            stroke="#7c9b7e"
            strokeWidth="10"
          />
          <path
            d="M277 100V81L318 71"
            fill="none"
            stroke="#193323"
            strokeWidth="7"
          />
          <path
            d="M183 183L170 212H207L197 183Z"
            fill="#1c3123"
            stroke="#47694f"
          />
          <rect
            x="177"
            y="174"
            width="26"
            height="11"
            rx="2"
            fill="#496650"
            stroke="#92b599"
          />
          <path
            d="M203 180H226V153"
            stroke="#7eaf88"
            strokeWidth="1.2"
            fill="none"
          />
          {(
            [
              { key: "temp", x: 190, y: 177 },
              { key: "rh", x: 120, y: 153 },
              { key: "co2", x: 236, y: 222 },
            ] as const
          ).map((p) => (
            <g
              key={p.key}
              onPointerEnter={() => setSensor(p.key)}
              onClick={() => setSensor(p.key)}
              style={{ cursor: "pointer" }}
            >
              <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
              <circle
                cx={p.x}
                cy={p.y}
                r={sensor === p.key ? 10 : 6}
                fill="#162b20"
                stroke={offline ? "#9aa79c" : "#85ffc0"}
                strokeWidth="1"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r="2.5"
                fill={offline ? "#9aa79c" : "#85ffc0"}
              />
            </g>
          ))}
          <path
            d="M90 264L151 302M167 303L311 268"
            stroke="#63836a"
            strokeWidth=".5"
            strokeDasharray="3 3"
          />
          <text
            x="53"
            y="285"
            fill="#9ab6a0"
            fontSize="8"
            fontFamily="JetBrains Mono, monospace"
          >
            KEIN MASSSTAB
          </text>
        </svg>
      </div>
      <div className="twin-sensors" aria-label="Sensor auswählen">
        {(["temp", "rh", "co2"] as const).map((key) => (
          <button
            key={key}
            className={sensor === key ? "active" : ""}
            onClick={() => setSensor(key)}
            aria-pressed={sensor === key}
          >
            {key === "temp" ? "Temperatur" : key === "rh" ? "Feuchte" : "CO2"}
          </button>
        ))}
      </div>
      <div className="twin-reading">
        <span>
          <Thermometer size={15} />
          {values[sensor].label}
        </span>
        <strong>
          {selectedValue == null
            ? "keine Angabe"
            : `${formatDecimal(selectedValue, sensor === "temp" ? 1 : 0)} ${values[sensor].unit}`}
        </strong>
      </div>
      <Resource resource={resource} empty={(data) => data.length === 0}>
        {() => (
          <div className="device-list">
            {devices.map((device) => {
              const Icon = device.name.toLowerCase().includes("licht")
                ? Lightbulb
                : Fan;
              return (
                <div className="device-row" key={device.id}>
                  <Icon size={16} />
                  <span>
                    {device.name}
                    <small>
                      {device.on === null
                        ? "Zustand: keine Angabe"
                        : device.on
                          ? "An / gelesen"
                          : "Aus / gelesen"}
                    </small>
                  </span>
                  <button
                    disabled={offline || busy}
                    onClick={() => {
                      setError("");
                      setConfirm(device);
                    }}
                    className="device-switch"
                    aria-label={`${device.name} ${device.on ? "ausschalten" : "einschalten"}`}
                  >
                    <span>{device.on ? "Ausschalten" : "Einschalten"}</span>
                    <span
                      className={device.on ? "switch-track on" : "switch-track"}
                    >
                      <i />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Resource>
      <p className="twin-foot" aria-live="polite">
        {note ||
          "Schalten nur mit Bestätigung. Status erst nach erneutem Lesen."}
      </p>
      <Modal
        open={!!confirm}
        onClose={() => {
          if (!busy) setConfirm(null);
        }}
        title={`${confirm?.name ?? "Gerät"} ${confirm?.on ? "ausschalten" : "einschalten"}?`}
        description={
          IS_DEMO
            ? "Dies ist eine lokale Simulation. Kein echtes Gerät wird geschaltet."
            : "Der neue Zustand wird erst nach einer bestätigten Rücklesung angezeigt."
        }
        footer={
          <>
            <button
              className="field-button secondary"
              disabled={busy}
              onClick={() => setConfirm(null)}
            >
              <X size={16} /> Abbrechen
            </button>
            <button
              className="field-button primary"
              disabled={busy}
              onClick={apply}
            >
              {busy ? (
                <RefreshCw size={16} className="loading-spin" />
              ) : (
                <Check size={16} />
              )}
              {busy ? "Schalten und erneut lesen..." : "Schalten bestätigen"}
            </button>
          </>
        }
      >
        <p className="muted text-sm leading-6">
          {confirm?.on === null
            ? "Der bisherige Zustand ist nicht bekannt. Die Aktion setzt einen ausdrücklich bestätigten Sollzustand."
            : "Bitte prüfe die Aktion. Der Zustand wird nicht optimistisch vorweggenommen."}
        </p>
        {error && (
          <p role="alert" className="mt-4 text-status-danger">
            {error} Erneut versuchen über die Bestätigung.
          </p>
        )}
      </Modal>
    </section>
  );
}

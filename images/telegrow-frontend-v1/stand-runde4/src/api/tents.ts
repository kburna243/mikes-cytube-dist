import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { DeviceState, Tent } from "@/api/types";

let demoTents: Tent[] | null = null;
const demoDeviceStates = new Map<string, boolean>();
const demoDeviceReadAt = new Map<string, string>();

function cloneTent(tent: Tent): Tent {
  return {
    ...tent,
    sensors: { ...tent.sensors },
    devices: tent.devices.map((device) => ({ ...device })),
  };
}

async function ensureDemoTents(): Promise<Tent[]> {
  if (!demoTents) {
    const raw = await loadDemoJson<Tent[]>("tents.json");
    demoTents = raw.map(cloneTent);
  }
  return demoTents;
}

export async function listTents(): Promise<Tent[]> {
  if (getDataMode() === "demo") return (await ensureDemoTents()).map(cloneTent);
  return fetchLive<Tent[]>("/api/tents");
}

export async function createTent(name: string): Promise<Tent> {
  const trimmed = name.trim();
  if (trimmed.length < 2)
    throw new ApiError(422, "Der Zeltname braucht mindestens zwei Zeichen.");
  if (trimmed.length > 60)
    throw new ApiError(422, "Der Zeltname darf höchstens 60 Zeichen haben.");

  if (getDataMode() === "demo") {
    const tents = await ensureDemoTents();
    const tent: Tent = {
      id: tents.reduce((highest, item) => Math.max(highest, item.id), 0) + 1,
      name: trimmed,
      active: tents.length === 0,
      source_mode: "manual",
      sensors: {},
      devices: [],
    };
    demoTents = [...tents, tent];
    return cloneTent(tent);
  }
  return fetchLive<Tent>("/api/tents/", {
    method: "POST",
    body: { name: trimmed },
  });
}

export async function renameTent(id: number, name: string): Promise<Tent> {
  const trimmed = name.trim();
  if (trimmed.length < 2)
    throw new ApiError(422, "Der Zeltname braucht mindestens zwei Zeichen.");
  if (getDataMode() === "demo") {
    const tents = await ensureDemoTents();
    const found = tents.find((tent) => tent.id === id);
    if (!found) throw new ApiError(404, "Dieses Zelt wurde nicht gefunden.");
    found.name = trimmed;
    return cloneTent(found);
  }
  return fetchLive<Tent>(`/api/tents/${id}/`, {
    method: "PATCH",
    body: { name: trimmed },
  });
}

export async function setActiveTent(id: number): Promise<Tent[]> {
  if (getDataMode() === "demo") {
    const tents = await ensureDemoTents();
    if (!tents.some((tent) => tent.id === id))
      throw new ApiError(404, "Dieses Zelt wurde nicht gefunden.");
    for (const tent of tents) tent.active = tent.id === id;
    return tents.map(cloneTent);
  }
  await fetchLive<unknown>(`/api/tents/${id}/activate/`, { method: "POST" });
  return fetchLive<Tent[]>("/api/tents");
}

function keyFor(tentId: number, deviceId: string): string {
  return `${tentId}:${deviceId}`;
}

export async function readDevices(tentId: number): Promise<DeviceState[]> {
  if (getDataMode() === "demo") {
    const tents = await ensureDemoTents();
    const tent = tents.find((item) => item.id === tentId);
    if (!tent) throw new ApiError(404, "Dieses Zelt wurde nicht gefunden.");
    return tent.devices.map((device) => {
      const key = keyFor(tentId, device.id);
      return {
        ...device,
        on: demoDeviceStates.get(key) ?? null,
        lastReadAt: demoDeviceReadAt.get(key) ?? null,
      };
    });
  }
  return fetchLive<DeviceState[]>(`/api/tents/${tentId}/devices`);
}

export async function setDeviceState(
  tentId: number,
  deviceId: string,
  on: boolean,
): Promise<DeviceState[]> {
  if (getDataMode() === "demo") {
    const tents = await ensureDemoTents();
    const tent = tents.find((item) => item.id === tentId);
    if (!tent) throw new ApiError(404, "Dieses Zelt wurde nicht gefunden.");
    if (!tent.devices.some((device) => device.id === deviceId)) {
      throw new ApiError(404, "Dieses Gerät wurde nicht gefunden.");
    }
    const key = keyFor(tentId, deviceId);
    demoDeviceStates.set(key, on);
    // The UI receives a value only after this fresh read completes.
    demoDeviceReadAt.set(key, new Date().toISOString());
    return readDevices(tentId);
  }
  await fetchLive<unknown>(
    `/api/tents/${tentId}/devices/${encodeURIComponent(deviceId)}`,
    {
      method: "PATCH",
      body: { on },
    },
  );
  return fetchLive<DeviceState[]>(`/api/tents/${tentId}/devices`);
}

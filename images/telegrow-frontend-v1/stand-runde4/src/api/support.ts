import { ApiError, fetchLive, getDataMode } from "@/api/client";

export interface SupportRequest {
  category: string;
  email: string;
  subject: string;
  message: string;
}

export async function submitSupportRequest(
  _payload: SupportRequest,
): Promise<{ sent: true }> {
  if (getDataMode() === "demo") {
    throw new ApiError(
      501,
      "Der Support-Versand ist noch nicht verfügbar. In dieser Demo wurde nichts übertragen oder gespeichert.",
    );
  }
  await fetchLive<unknown>("/api/support/tickets/", {
    method: "POST",
    body: _payload,
  });
  return { sent: true };
}

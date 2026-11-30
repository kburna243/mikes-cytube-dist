import { ApiError, fetchLive, getDataMode, loadDemoJson } from "@/api/client";
import type { ShopProduct } from "@/api/types";

function normalizeProducts(payload: unknown): ShopProduct[] {
  if (Array.isArray(payload)) return payload as ShopProduct[];
  if (
    payload &&
    typeof payload === "object" &&
    Array.isArray((payload as { items?: unknown }).items)
  ) {
    return (payload as { items: ShopProduct[] }).items;
  }
  throw new ApiError(
    502,
    "Die Antwort der Shop-API hat ein unbekanntes Format.",
  );
}

export async function getShopProducts(): Promise<ShopProduct[]> {
  if (getDataMode() === "demo")
    return loadDemoJson<ShopProduct[]>("shop-products.json");
  return normalizeProducts(await fetchLive<unknown>("/api/shop/products/"));
}

export interface ShopInquiry {
  name: string;
  email: string;
  message: string;
  productIds: number[];
}

export async function submitShopInquiry(
  payload: ShopInquiry,
): Promise<{ sent: true }> {
  if (getDataMode() === "demo") {
    throw new ApiError(
      501,
      "Anfragen werden im Demo-Modus nicht gesendet – es wurde nichts übertragen oder gespeichert.",
    );
  }
  await fetchLive<unknown>("/api/shop/inquiries/", {
    method: "POST",
    body: payload,
  });
  return { sent: true };
}

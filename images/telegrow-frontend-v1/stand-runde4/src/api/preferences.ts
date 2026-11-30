const AGE_KEY = "telegrow_age_confirmed";
const KITCHEN_NOTICE_KEY = "telegrow_kitchen_notice_confirmed";

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key: string, value: boolean): void {
  try {
    if (value) localStorage.setItem(key, "1");
    else localStorage.removeItem(key);
  } catch {
    // Local preferences are a convenience; content remains usable in this tab.
  }
}

export function hasAgeConsent(): boolean {
  return readFlag(AGE_KEY);
}

export function setAgeConsent(value: boolean): void {
  writeFlag(AGE_KEY, value);
}

export function hasKitchenNoticeConsent(): boolean {
  return readFlag(KITCHEN_NOTICE_KEY);
}

export function setKitchenNoticeConsent(value: boolean): void {
  writeFlag(KITCHEN_NOTICE_KEY, value);
}

export function getStrainComparison(): number[] {
  try {
    const ids: unknown = JSON.parse(
      localStorage.getItem("telegrow_comparison") ?? "[]",
    );
    return Array.isArray(ids)
      ? [
          ...new Set(
            ids.filter(
              (id): id is number =>
                typeof id === "number" && Number.isInteger(id),
            ),
          ),
        ].slice(0, 3)
      : [];
  } catch {
    return [];
  }
}
export function setStrainComparison(ids: number[]): void {
  try {
    localStorage.setItem(
      "telegrow_comparison",
      JSON.stringify(ids.slice(0, 3)),
    );
  } catch {
    /* Comparison remains usable in memory. */
  }
}

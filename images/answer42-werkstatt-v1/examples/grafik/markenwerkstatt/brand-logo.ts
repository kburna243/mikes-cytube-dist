// Reine Logo-Funktionen (kein React): vom Studio im Browser und vom Server-Export gemeinsam genutzt.
export type DirectionId = "botanical" | "wild" | "urban";

/** Farbwelten der drei Gestaltungsrichtungen (Studio-Auswahl und Server-Export). */
export const DIRECTION_PALETTES: Record<DirectionId, { name: string; value: string }[]> = {
  botanical: [
    { name: "Wald", value: "#244639" },
    { name: "Salbei", value: "#9BAA82" },
    { name: "Leinen", value: "#F4F1E8" },
    { name: "Erde", value: "#C66B4E" },
  ],
  wild: [
    { name: "Moos", value: "#36533E" },
    { name: "Aprikose", value: "#E5A17F" },
    { name: "Kreide", value: "#F5EEE3" },
    { name: "Beere", value: "#793C43" },
  ],
  urban: [
    { name: "Tiefgrün", value: "#163F3B" },
    { name: "Mint", value: "#A8C6B3" },
    { name: "Stein", value: "#EEF0E9" },
    { name: "Ziegel", value: "#C76952" },
  ],
};

export function paletteFor(direction: DirectionId) {
  if (direction === "wild") {
    return { ink: "#3F3530", ground: "#F5EEE3", accent: "#E07653", leaf: "#36533E" };
  }
  if (direction === "urban") {
    return { ink: "#183B37", ground: "#EAF0E9", accent: "#C76952", leaf: "#A8C6B3" };
  }
  return { ink: "#244639", ground: "#E9EDDF", accent: "#C66B4E", leaf: "#8FA27A" };
}

export function getMarkMarkup(direction: DirectionId, mono: boolean, invert = false) {
  const palette = paletteFor(direction);
  const ink = invert ? "#F7F4EA" : mono ? "#244639" : palette.ink;
  const ground = mono ? "none" : palette.ground;
  const accent = mono ? ink : palette.accent;
  const leaf = mono ? ink : palette.leaf;
  if (direction === "wild") {
    return `<circle cx="64" cy="64" r="56" fill="${ground}"/><path d="M63 67c-26-4-35-19-25-36 18 1 30 13 25 36Z" fill="${leaf}"/><path d="M64 65c2-25 16-37 34-29 1 18-11 31-34 29Z" fill="${accent}"/><path d="M65 64c23 4 34 18 24 35-18 0-30-12-24-35Z" fill="${ink}"/><path d="M64 66c-3 24-17 36-34 27-1-17 11-29 34-27Z" fill="${leaf}"/><circle cx="64" cy="65" r="8" fill="${ground === "none" ? (invert ? "#244639" : "#F7F4EA") : ground}"/>`;
  }
  if (direction === "urban") {
    return `<circle cx="64" cy="64" r="56" fill="${ground}"/><path d="M64 19 73 51 105 42 82 64 105 86 73 77 64 109 55 77 23 86 46 64 23 42 55 51 64 19Z" fill="${leaf}"/><circle cx="64" cy="64" r="17" fill="${ink}"/><circle cx="64" cy="64" r="6" fill="${mono ? (invert ? "#244639" : "#F7F4EA") : palette.ground}"/><path d="M64 14v12M114 64h-12M64 114v-12M14 64h12" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return `<circle cx="64" cy="64" r="56" fill="${ground}"/><path d="M57 92c8-15 12-33 13-59" fill="none" stroke="${ink}" stroke-width="4.3" stroke-linecap="round"/><path d="M66 62c-23 0-36-10-37-29 19-2 34 7 37 29Z" fill="${leaf}"/><path d="M68 48c4-20 17-31 36-29-1 19-13 30-36 29Z" fill="${ink}"/><path d="M59 78c-18 0-29-8-31-23 17-2 29 6 31 23Z" fill="${accent}"/><circle cx="91" cy="34" r="5" fill="${accent}"/>`;
}

export function xmlEscape(value: string) {
  return value.replace(/[<>&"']/g, (character) => {
    const escapeMap: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&apos;",
    };
    return escapeMap[character] ?? character;
  });
}

export function buildLogoSvg(
  direction: DirectionId,
  name: string,
  tagline: string,
  mono = false,
  symbolOnly = false,
  invert = false,
) {
  const palette = paletteFor(direction);
  const ink = invert ? "#F7F4EA" : mono ? "#244639" : palette.ink;
  const mark = getMarkMarkup(direction, mono, invert);
  const title = xmlEscape(`${name} — Bild- und Wortmarke`);
  const subtitle = xmlEscape(tagline || "");
  const word = xmlEscape(name);
  const lockup = symbolOnly
    ? ""
    : `<g fill="${ink}"><text x="226" y="112" font-family="Georgia, 'Times New Roman', serif" font-size="62" letter-spacing="-1.2">${word}</text><text x="230" y="154" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="600" letter-spacing="4.1">${subtitle.toLocaleUpperCase("de-DE")}</text></g>`;
  const width = symbolOnly ? 160 : 1050;
  const height = symbolOnly ? 160 : 270;
  const markX = symbolOnly ? 16 : 56;
  const markY = symbolOnly ? 16 : 71;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc"><title id="title">${title}</title><desc id="desc">Vektorbasiertes Logo mit eigenständiger Bildmarke, beschrifteter Wortmarke und sauberem ViewBox-Seitenverhältnis.</desc><g id="bildmarke" transform="translate(${markX} ${markY})">${mark}</g>${lockup}</svg>`;
}


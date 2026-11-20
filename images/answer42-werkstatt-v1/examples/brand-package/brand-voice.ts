/**
 * Answer42 Markenwerkstatt Suite — Brand Voice Engine
 * Tonalitäts-Matrix, Do's & Don'ts und Multi-Channel Copy Generator
 */

export interface TonalityMatrix {
  formality: number; // 0 = Formell (Sie) .. 100 = Nahbar (Du/Moin)
  humor: number;     // 0 = Ernst & Tiefsinnig .. 100 = Humorvoll & Augenzwinkernd
  emotion: number;   // 0 = Sachlich & Nüchtern .. 100 = Emotional & Begeisternd
  boldness: number;  // 0 = Zurückhaltend & Sanft .. 100 = Mutig & Meinungsstark
}

export interface VoiceRule {
  id: string;
  say: string;
  avoid: string;
  reason: string;
  category: "vocabulary" | "style" | "attitude";
}

export interface MultiChannelCopy {
  banner: {
    headline: string;
    subline: string;
    cta: string;
  };
  social: {
    hook: string;
    body: string;
    hashtags: string[];
  };
  newsletter: {
    subject: string;
    preview: string;
    body: string;
    signoff: string;
  };
  support: {
    situation: string;
    reply: string;
  };
}

export interface VoiceGuideData {
  matrix: TonalityMatrix;
  dosAndDonts: VoiceRule[];
  channels?: MultiChannelCopy;
}

// =============================================================================
// Standard-Presets je nach Marken-Kontext
// =============================================================================

export const DEFAULT_TONALITY_MATRIX: TonalityMatrix = {
  formality: 75,  // Nahbar, Du/Moin mit Herz
  humor: 35,      // Ernsthaft, aber freundlich-menschlich
  emotion: 65,    // Emotional & naturverbunden
  boldness: 60,   // Selbstbewusst mit Haltung
};

export const DEFAULT_VOICE_RULES: VoiceRule[] = [
  {
    id: "vr-1",
    say: "Konkret und nachvollziehbar",
    avoid: "Floskeln und Superlative ohne Beleg",
    reason: "Belegbare Aussagen schaffen Vertrauen und unterstreichen Substanz.",
    category: "vocabulary",
  },
  {
    id: "vr-2",
    say: "Gemeinsam planen & zuhören",
    avoid: "Komplettlösung von der Stange",
    reason: "Nahbarkeit und Partnerschaft auf Augenhöhe schaffen Vertrauen.",
    category: "style",
  },
  {
    id: "vr-3",
    say: "Langlebiger Nutzen",
    avoid: "Schnell, billig & ohne Haltung",
    reason: "Klare Haltung gegen kurzlebige Trends und Beliebigkeit.",
    category: "attitude",
  },
  {
    id: "vr-4",
    say: "Klare Aussagen mit Begründung",
    avoid: "Austauschbare Marketing-Phrasen",
    reason: "Eine eigene Stimme ist wiedererkennbar und glaubwürdig.",
    category: "vocabulary",
  },
  {
    id: "vr-5",
    say: "Sorgfältige Ausführung mit Zeit & Verstand",
    avoid: "Express-Versprechen ohne Deckung",
    reason: "Gute Dinge brauchen Reife, Geduld und Präzision.",
    category: "vocabulary",
  },
];

// Presets für typische Szenarien
export const PROMPT_PRESETS = [
  {
    id: "vacation",
    label: "☀️ Betriebspause & Ferien",
    prompt: "Wir machen vom 1. bis 15. August Sommerpause. Dringende Fälle sind per Mail erreichbar. Ab 16. August sind wir wieder voll da.",
  },
  {
    id: "season",
    label: "🌱 Neue Saison & Termine",
    prompt: "Wir starten in die neue Saison mit neuen Angeboten. Termine für den Herbst sind ab jetzt buchbar.",
  },
  {
    id: "upgrade",
    label: "⚡ Umstellung & neue Standards",
    prompt: "Wir haben unseren Betrieb auf Ökostrom umgestellt und arbeiten ab sofort klimafreundlicher.",
  },
  {
    id: "delay",
    label: "⏳ Ehrliche Verzögerung",
    prompt: "Wegen einer Lieferverzögerung verschiebt sich die Fertigstellung um ca. 4 Tage. Sorgfalt geht vor Schnelligkeit.",
  },
];

// Presets für Tonalitäts-Matrix
/** Welche Tonalitäts-Voreinstellung zu einer Branchen-Vorlage gehört (Vorlagen-ID aus BRAND_TEMPLATES). */
export const MATRIX_BY_TEMPLATE: Record<string, string> = {
  morgenstern: "botanical",
  moinkaffee: "nordic",
  boernersolutions: "tech",
  auracosmetics: "wellness",
  holzwerk: "craft",
};

export const MATRIX_PRESETS: Record<string, { label: string; matrix: TonalityMatrix }> = {
  botanical: {
    label: "🌿 Botanisch & Natürlich",
    matrix: { formality: 78, humor: 35, emotion: 70, boldness: 58 },
  },
  nordic: {
    label: "☕ Nordisch & Herzlich (Kaffee)",
    matrix: { formality: 88, humor: 55, emotion: 75, boldness: 65 },
  },
  tech: {
    label: "⚡ Tech & Enterprise (Apex)",
    matrix: { formality: 32, humor: 15, emotion: 30, boldness: 82 },
  },
  wellness: {
    label: "✨ Poesie & Achtsamkeit (Aura)",
    matrix: { formality: 65, humor: 20, emotion: 88, boldness: 45 },
  },
  craft: {
    label: "🛠️ Handwerk & Meisterschaft (Korn & Kante)",
    matrix: { formality: 72, humor: 40, emotion: 62, boldness: 70 },
  },
};

// =============================================================================
// Hochentwickelter Lokaler Regel- & Heuristik-Generator
// =============================================================================

export function generateLocalVoiceChannels(params: {
  prompt: string;
  brandName: string;
  tagline: string;
  industry: string;
  matrix: TonalityMatrix;
  rules?: VoiceRule[];
}): MultiChannelCopy {
  const { prompt, brandName, tagline, industry, matrix } = params;
  const pLower = (prompt || "").toLowerCase();

  // Ansprache ableiten: Formell (Sie) oder Nahbar (Du)
  const isDu = matrix.formality >= 50;
  const isEmotional = matrix.emotion >= 50;
  const isBold = matrix.boldness >= 50;
  const isHumorous = matrix.humor >= 50;

  const pronounYou = isDu ? "du" : "Sie";
  const pronounYour = isDu ? "dein" : "Ihr";
  const pronounYourCap = isDu ? "Dein" : "Ihr";
  const pronounYouAcc = isDu ? "dich" : "Sie";
  const pronounYouDat = isDu ? "dir" : "Ihnen";

  // Hashtag-Basis
  const cleanBrandTag = brandName.replace(/[^a-zA-Z0-9]/g, "");
  const baseHashtags = [
    `#${cleanBrandTag}`,
    `#${industry.split(" ")[0]?.replace(/[^a-zA-Z0-9]/g, "") || "Marke"}`,
    isEmotional ? "#MitHerzUndHand" : "#Qualität",
    isBold ? "#KlareKante" : "#WerteOrientiert",
  ];

  const rawClean = prompt.trim() || `${brandName} arbeitet mit Haltung und Sorgfalt.`;
  const firstSentence = rawClean.split(/[.!?\n]/)[0] || rawClean;
  const greet = isDu ? "Hallo," : "Guten Tag,";
  const greetFormal = isDu ? "Hallo zusammen," : "Sehr geehrte Damen und Herren,";
  const signature = `${brandName}${tagline ? ` — ${tagline}` : ""}`;

  // 1. Erkennung: Betriebspause / Urlaub / Ferien
  if (pLower.includes("pause") || pLower.includes("urlaub") || pLower.includes("sommer") || pLower.includes("ferien")) {
    const dates = prompt.match(/\b\d{1,2}\.?\s*(?:bis|-)\s*\d{1,2}\.?\s*(?:[A-Za-zäöü]+)?/i)?.[0] || "in den kommenden Tagen";
    const contact = prompt.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i)?.[0] || "unseren Support-Kanälen";

    return {
      banner: {
        headline: `Kurze Pause bei ${brandName}: Wir sind bald wieder da`,
        subline: `Vom ${dates} ist unser Betrieb pausiert. Dringende Anliegen erreichen uns über ${contact}.`,
        cta: "Kontakt & Details",
      },
      social: {
        hook: `Kurze Pause bei ${brandName}: Wir laden die Akkus auf. ☀️`,
        body: `Vom ${dates} legen wir die Arbeit kurz nieder, damit wir danach wieder mit voller Aufmerksamkeit für ${pronounYouAcc} da sind.\n\n${
          isDu
            ? "Für dringende Fälle bleibt unser Postfach im Blick."
            : "Bei dringenden Anliegen erreichen Sie uns weiterhin per E-Mail."
        }\n\nWir freuen uns darauf, danach wieder an ${pronounYour}en Anliegen weiterzuarbeiten!`,
        hashtags: [...baseHashtags, "#Betriebspause", "#Durchatmen"],
      },
      newsletter: {
        subject: `Kurze Pause: ${brandName} ist ${dates} nicht im Regelbetrieb`,
        preview: `Was in dieser Zeit gilt und wie ${pronounYou} uns im Notfall erreich${isDu ? "st" : "en"}.`,
        body: `${greetFormal}\n\nauch gute Arbeit braucht Pausen. Vom ${dates} ist ${brandName} nicht im Regelbetrieb.\n\nWas ${pronounYou} wissen ${isDu ? "musst" : "müssen"}:\n• Laufende Vorgänge sind geordnet übergeben.\n• Für dringende Fälle erreichen ${isDu ? "dich" : "Sie"} uns unter ${contact}.\n• Danach arbeiten wir wieder mit gewohnter Sorgfalt weiter.\n\nGenieße${isDu ? "" : "n Sie"} die Zeit!`,
        signoff: `Herzliche Grüße,\n${isDu ? "Dein" : "Ihr"} Team von ${brandName}`,
      },
      support: {
        situation: "Kunde fragt während der Betriebspause nach dem Stand oder nach Hilfe.",
        reply: `${greet}\n\nvielen Dank für ${pronounYour}e Nachricht. Wir befinden uns derzeit in einer Betriebspause (${dates}).\n\nHandelt es sich um einen dringenden Fall? Bitte ${isDu ? "schreib" : "schreiben Sie"} an ${contact}, wir melden uns zeitnah.\n\nAlle regulären Anfragen beantworten wir ab dem ersten Werktag nach der Pause mit gewohnter Sorgfalt.`,
      },
    };
  }

  // 2. Erkennung: Saisonstart / Neues Angebot / Termine
  if (pLower.includes("saison") || pLower.includes("start") || pLower.includes("neu") || pLower.includes("termin") || pLower.includes("angebot")) {
    return {
      banner: {
        headline: `Es geht los: Jetzt Termine sichern`,
        subline: `${brandName} startet mit neuen Angeboten und viel Sorgfalt in die nächste Phase.`,
        cta: isDu ? "Sichere dir deinen Termin" : "Jetzt Erstgespräch vereinbaren",
      },
      social: {
        hook: `Gute Arbeit beginnt lange vor dem ersten Schritt. ✨`,
        body: `Die nächste Saison steht vor der Tür, und wir haben die Zeit genutzt, um Neues vorzubereiten.\n\n${
          isDu
            ? "Möchtest du dieses Jahr etwas Neues angehen? Die ersten Termine sind ab sofort buchbar."
            : "Möchten Sie dieses Jahr etwas Neues angehen? Die ersten Termine vergeben wir ab sofort."
        }\n\nWir nehmen uns Zeit für jedes Vorhaben, mit Sorgfalt und Haltung.`,
        hashtags: [...baseHashtags, "#Saisonstart", "#TermineBuchen"],
      },
      newsletter: {
        subject: `Es geht los: Die neue Saison bei ${brandName}`,
        preview: `Neue Angebote und die ersten freien Termine für ${pronounYouAcc}.`,
        body: `${greetFormal}\n\nmit dem Start der neuen Saison kribbelt es auch bei ${brandName}.\n\n${rawClean}\n\nDa wir jedes Vorhaben mit voller Aufmerksamkeit betreuen, sind unsere Kapazitäten begrenzt. Wenn ${pronounYou} dieses Jahr etwas Konkretes vor${isDu ? "hast" : "haben"}, empfehlen wir ein frühzeitiges Kennenlernen.`,
        signoff: `Mit den besten Grüßen,\n${signature}`,
      },
      support: {
        situation: "Kunde möchte wissen, wie schnell ein Vorhaben starten kann.",
        reply: `${greet}\n\nvielen Dank für das Interesse an unserer Arbeit! Wir freuen uns über ${pronounYour}e Anfrage.\n\nEin Vorhaben durchläuft bei uns immer drei klare Schritte: 1. Kennenlernen und Briefing, 2. Konzept und Entwurf, 3. Umsetzung.\n\nPasst ${pronounYouDat} für eine fundierte Erstberatung ein unverbindliches Telefonat in der kommenden Woche?`,
      },
    };
  }

  // 3. Erkennung: Umstellung / Nachhaltigkeit / Qualität
  if (pLower.includes("ökostrom") || pLower.includes("klimafreundlich") || pLower.includes("nachhaltig") || pLower.includes("umgestellt") || pLower.includes("qualität")) {
    return {
      banner: {
        headline: `Wir haben umgestellt. Mit Haltung.`,
        subline: `${brandName} arbeitet ab sofort konsequent nach neuen Standards.`,
        cta: "Mehr dazu",
      },
      social: {
        hook: `Wenn der Anspruch wächst, ändert man die Arbeitsweise. 🌍`,
        body: `Wir haben einen Schritt gemacht, der uns seit Monaten am Herzen liegt: ${firstSentence}.\n\nWas das für ${pronounYouAcc} bedeutet?\n✓ Nachvollziehbar: Wir sagen, was sich ändert\n✓ Verbindlich: Es gilt ab sofort\n✓ Ehrlich: Keine leeren Versprechen\n\n${brandName} steht für Haltung.`,
        hashtags: [...baseHashtags, "#ImWandel", "#MitHaltung"],
      },
      newsletter: {
        subject: `Neu bei ${brandName}: Wir haben umgestellt`,
        preview: `Was sich ändert und was das für ${pronounYouAcc} bedeutet.`,
        body: `${greetFormal}\n\nwir glauben, dass echte Qualität sich in der täglichen Arbeit zeigt. Deshalb haben wir eine wichtige Entscheidung getroffen:\n\n${rawClean}\n\nWenn ${pronounYou} Details wissen ${isDu ? "möchtest" : "möchten"}, antworte${isDu ? "" : "n Sie"} einfach auf diese E-Mail. Wir erklären ${pronounYouDat} gern jeden Schritt.`,
        signoff: `Mit besten Grüßen,\n${brandName}`,
      },
      support: {
        situation: "Kunde fragt nach, was sich durch die Umstellung für ihn ändert.",
        reply: `${greet}\n\neine berechtigte Frage! Kurz gesagt: ${firstSentence}.\n\nIm Alltag ${isDu ? "merkst du" : "merken Sie"} davon vor allem, dass die Zusammenarbeit verlässlich und nachvollziehbar bleibt. Wenn ${pronounYou} Details wissen ${isDu ? "möchtest" : "möchten"}, stimmen wir den Ablauf gern vorab mit ${pronounYouDat} ab.`,
      },
    };
  }

  // 4. Erkennung: Verzögerung / Lieferung / Ehrliches Update
  if (pLower.includes("verzöger") || pLower.includes("verspät") || pLower.includes("lieferung") || pLower.includes("wetter") || pLower.includes("regen")) {
    return {
      banner: {
        headline: `Sorgfalt vor Schnelligkeit: Aktuelles Update`,
        subline: `Es verzögert sich um wenige Tage. Qualität und Verlässlichkeit haben Vorrang.`,
        cta: "Ansprechpartner kontaktieren",
      },
      social: {
        hook: `Manchmal heißt gut: kurz warten. Und wir sagen es offen. ⏳`,
        body: `${rawClean}\n\nTransparenz ist für uns kein Extra, sondern Ehrensache. Qualität bedeutet auch, Nein zu Schnellschüssen zu sagen.\n\nDanke für ${pronounYour} Vertrauen und Verständnis!`,
        hashtags: [...baseHashtags, "#EhrlicheKommunikation", "#Sorgfalt"],
      },
      newsletter: {
        subject: `Ehrliches Update zu laufenden Vorhaben bei ${brandName}`,
        preview: `Warum es etwas länger dauert und wie wir ${pronounYour}e Ergebnisse absichern.`,
        body: `${greetFormal}\n\n${rawClean}\n\nWir könnten hetzen, aber das widerspräche unserem Anspruch und ${pronounYour}em Wunsch nach verlässlichen Ergebnissen. Den neuen Zeitplan stimmen wir individuell mit ${pronounYouDat} ab.`,
        signoff: `Mit herzlichem Dank für ${pronounYour} Verständnis,\n${brandName}`,
      },
      support: {
        situation: "Kunde fragt besorgt nach, warum es sich verzögert.",
        reply: `${greet}\n\nvielen Dank für ${pronounYour}e Nachfrage. Wir verstehen, dass ${pronounYou} sich einen zügigen Fortschritt wünsch${isDu ? "st" : "en"}.\n\n${rawClean}\n\nUm Qualität und Verlässlichkeit zu sichern, setzen wir die Arbeiten fort, sobald die Voraussetzungen stimmen. ${pronounYourCap} Ansprechpartner meldet sich zeitnah mit einem konkreten Update.`,
      },
    };
  }

  // 5. Allgemeiner / Heuristischer Fall für beliebige Roheingaben
  return {
    banner: {
      headline: `${brandName}: ${firstSentence.slice(0, 50)}${firstSentence.length > 50 ? "..." : ""}`,
      subline: `${rawClean.slice(0, 140)}. Präzise umgesetzt mit meisterhafter Haltung.`,
      cta: isDu ? "Jetzt mehr erfahren" : "Details ansehen",
    },
    social: {
      hook: `${isHumorous ? "Schon gewusst? " : ""}${firstSentence} ✨`,
      body: `${rawClean}\n\nBei ${brandName} glauben wir daran, dass gute Ergebnisse aus klaren Werten und handwerklicher Sorgfalt entstehen. ${
        isDu ? "Wie siehst du das?" : "Wie sind Ihre Erfahrungen dazu?"
      }\n\nSchreibt uns gern ${pronounYour}e Gedanken in die Kommentare!`,
      hashtags: baseHashtags,
    },
    newsletter: {
      subject: `Neuigkeiten von ${brandName}: ${firstSentence.slice(0, 45)}`,
      preview: `${rawClean.slice(0, 90)}...`,
      body: `${isDu ? "Hallo lieber Partner," : "Sehr geehrte Damen und Herren,"}\n\nwir möchten ${pronounYouDat} heute ein kurzes, wichtiges Update geben:\n\n${rawClean}\n\nFür uns steht immer im Vordergrund, dass alle Schritte transparent und mit höchster Sorgfalt begleitet werden. Falls ${pronounYou} Fragen ${isDu ? "hast" : "haben"}, antworte${isDu ? "" : "n Sie"} einfach direkt auf diese E-Mail.`,
      signoff: `Herzliche Grüße,\n${brandName} — ${tagline}`,
    },
    support: {
      situation: "Kundenanfrage zum aktuellen Sachverhalt.",
      reply: `${isDu ? "Hallo," : "Guten Tag,"}\n\nvielen Dank für ${pronounYour}e Nachricht bezüglich: „${firstSentence.slice(0, 40)}“.\n\n${rawClean}\n\nWir kümmern uns zuverlässig darum und melden uns unaufgefordert mit dem nächsten Schritt bei ${pronounYouDat}.`,
    },
  };
}

// =============================================================================
// JSON- und HTML-Generatoren für den Brand-Kit-Export (.zip)
// =============================================================================

export function generateBrandVoiceGuideJson(
  brandName: string,
  tagline: string,
  industry: string,
  voiceData?: VoiceGuideData
): string {
  const matrix = voiceData?.matrix || DEFAULT_TONALITY_MATRIX;
  const dosAndDonts = voiceData?.dosAndDonts || DEFAULT_VOICE_RULES;
  const sampleCopy = voiceData?.channels || generateLocalVoiceChannels({
    prompt: "Wir machen vom 1. bis 15. August Sommerpause, Notfallsupport ist per Mail da",
    brandName,
    tagline,
    industry,
    matrix,
    rules: dosAndDonts,
  });

  const exportPayload = {
    $schema: "https://answer42.de/schemas/brand-voice-v1.json",
    brand: {
      name: brandName,
      tagline,
      industry,
    },
    tonalityMatrix: {
      formality: {
        score: matrix.formality,
        poles: ["Formell / Sie", "Nahbar / Du & Moin"],
        description: matrix.formality >= 50 ? "Nahbar, warmherzig und auf Augenhöhe" : "Vornehm, formell und distanziert",
      },
      humor: {
        score: matrix.humor,
        poles: ["Ernst & Tiefgründig", "Humorvoll & Augenzwinkernd"],
        description: matrix.humor >= 50 ? "Heiter, augenzwinkernd und locker" : "Bedacht, seriös und substanzorientiert",
      },
      emotion: {
        score: matrix.emotion,
        poles: ["Sachlich & Faktenbasiert", "Emotional & Sinnlich"],
        description: matrix.emotion >= 50 ? "Sinnlich, bildhaft und voller Leidenschaft" : "Präzise, faktenorientiert und unaufgeregt",
      },
      boldness: {
        score: matrix.boldness,
        poles: ["Zurückhaltend & Sanft", "Mutig & Meinungsstark"],
        description: matrix.boldness >= 50 ? "Klare Kante, mutig und meinungsstark" : "Understatement, bedacht und rücksichtsvoll",
      },
    },
    rules: dosAndDonts.map((r) => ({
      say: r.say,
      avoid: r.avoid,
      reason: r.reason,
      category: r.category || "vocabulary",
    })),
    bestPractices: {
      heroNoticeBanner: sampleCopy.banner,
      socialMediaCaption: sampleCopy.social,
      customerNewsletter: sampleCopy.newsletter,
      customerSupportSnippet: sampleCopy.support,
    },
    metadata: {
      version: "1.0.0",
      generator: "Answer42 Markenwerkstatt Suite — Brand Voice Engine",
      exportedAt: new Date().toISOString(),
    },
  };

  return JSON.stringify(exportPayload, null, 2);
}

export function generateBrandVoiceCheatsheetHtml(
  brandName: string,
  tagline: string,
  industry: string,
  colors: { hex: string; role?: string; name?: string }[],
  voiceData?: VoiceGuideData
): string {
  const matrix = voiceData?.matrix || DEFAULT_TONALITY_MATRIX;
  const rules = voiceData?.dosAndDonts || DEFAULT_VOICE_RULES;
  const sampleCopy = voiceData?.channels || generateLocalVoiceChannels({
    prompt: "Wir machen vom 1. bis 15. August Sommerpause, Notfallsupport ist per Mail da",
    brandName,
    tagline,
    industry,
    matrix,
    rules,
  });

  const primary = colors.find((c) => c.role === "primary")?.hex || "#244639";
  const secondary = colors.find((c) => c.role === "secondary")?.hex || "#9BAA82";
  const accent = colors.find((c) => c.role === "accent")?.hex || "#C66B4E";
  const bg = colors.find((c) => c.role === "background")?.hex || "#F4F1E8";
  const text = colors.find((c) => c.role === "text")?.hex || "#1C231F";

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${brandName} — Brand Voice Cheatsheet & Tonalitäts-Guide</title>
  <style>
    :root {
      --color-primary: ${primary};
      --color-secondary: ${secondary};
      --color-accent: ${accent};
      --color-bg: ${bg};
      --color-text: ${text};
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: var(--color-bg);
      color: var(--color-text);
      line-height: 1.5;
      padding: 40px 20px;
    }
    .container {
      max-width: 960px;
      margin: 0 auto;
      background: #ffffff;
      padding: 48px;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.06);
      border: 1px solid rgba(0,0,0,0.08);
    }
    header {
      border-bottom: 2px solid var(--color-bg);
      padding-bottom: 32px;
      margin-bottom: 36px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 20px;
    }
    .brand-title {
      font-size: 32px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--color-primary);
      margin-bottom: 6px;
    }
    .brand-tagline {
      font-size: 16px;
      color: var(--color-text);
      opacity: 0.8;
      font-style: italic;
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background-color: var(--color-bg);
      color: var(--color-primary);
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    h2 {
      font-size: 20px;
      font-weight: 700;
      color: var(--color-primary);
      margin: 32px 0 16px 0;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    h2::before {
      content: "";
      display: inline-block;
      width: 8px;
      height: 20px;
      background: var(--color-accent);
      border-radius: 4px;
    }
    .matrix-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }
    .matrix-card {
      background: var(--color-bg);
      padding: 18px;
      border-radius: 12px;
      border: 1px solid rgba(0,0,0,0.04);
    }
    .matrix-header {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .matrix-bar-track {
      height: 8px;
      background: #e2e0d8;
      border-radius: 999px;
      overflow: hidden;
      position: relative;
    }
    .matrix-bar-fill {
      height: 100%;
      background: var(--color-primary);
      border-radius: 999px;
    }
    .matrix-labels {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: rgba(0,0,0,0.6);
      margin-top: 6px;
    }
    .rules-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 36px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid rgba(0,0,0,0.06);
    }
    .rules-table th {
      background: var(--color-primary);
      color: #ffffff;
      text-align: left;
      padding: 12px 16px;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .rules-table td {
      padding: 14px 16px;
      border-bottom: 1px solid rgba(0,0,0,0.06);
      font-size: 14px;
      vertical-align: top;
    }
    .rules-table tr:nth-child(even) td {
      background: #faf9f6;
    }
    .tag-say {
      color: #1b633b;
      font-weight: 700;
    }
    .tag-avoid {
      color: #a32222;
      text-decoration: line-through;
      font-weight: 600;
    }
    .channel-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 20px;
    }
    .channel-card {
      background: #faf9f6;
      border: 1px solid rgba(0,0,0,0.08);
      border-radius: 14px;
      padding: 22px;
    }
    .channel-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--color-primary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .channel-content {
      font-size: 13px;
      white-space: pre-line;
      background: #ffffff;
      padding: 14px;
      border-radius: 8px;
      border: 1px solid rgba(0,0,0,0.04);
      line-height: 1.6;
    }
    footer {
      margin-top: 48px;
      padding-top: 24px;
      border-top: 1px solid rgba(0,0,0,0.08);
      text-align: center;
      font-size: 12px;
      color: rgba(0,0,0,0.5);
    }
    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
      .container {
        box-shadow: none;
        border: none;
        padding: 20px;
      }
      .channel-card {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div>
        <div class="brand-title">${brandName}</div>
        <div class="brand-tagline">${tagline}</div>
      </div>
      <div style="text-align: right;">
        <span class="badge">Brand Voice & Copy Cheatsheet</span>
        <div style="font-size: 11px; margin-top: 6px; color: rgba(0,0,0,0.5);">${industry}</div>
      </div>
    </header>

    <h2>1. Tonalitäts-Matrix & Marken-Dimensionen</h2>
    <div class="matrix-grid">
      <div class="matrix-card">
        <div class="matrix-header">
          <span>Formell vs. Nahbar</span>
          <span>${matrix.formality}%</span>
        </div>
        <div class="matrix-bar-track">
          <div class="matrix-bar-fill" style="width: ${matrix.formality}%;"></div>
        </div>
        <div class="matrix-labels">
          <span>Formell (Sie)</span>
          <span>Nahbar (Du / Moin)</span>
        </div>
      </div>

      <div class="matrix-card">
        <div class="matrix-header">
          <span>Ernst vs. Humorvoll</span>
          <span>${matrix.humor}%</span>
        </div>
        <div class="matrix-bar-track">
          <div class="matrix-bar-fill" style="width: ${matrix.humor}%;"></div>
        </div>
        <div class="matrix-labels">
          <span>Tiefsinnig & Bedacht</span>
          <span>Augenzwinkernd & Heiter</span>
        </div>
      </div>

      <div class="matrix-card">
        <div class="matrix-header">
          <span>Sachlich vs. Emotional</span>
          <span>${matrix.emotion}%</span>
        </div>
        <div class="matrix-bar-track">
          <div class="matrix-bar-fill" style="width: ${matrix.emotion}%;"></div>
        </div>
        <div class="matrix-labels">
          <span>Fakten & Konstruktion</span>
          <span>Sinnlich & Begeisternd</span>
        </div>
      </div>

      <div class="matrix-card">
        <div class="matrix-header">
          <span>Zurückhaltend vs. Mutig</span>
          <span>${matrix.boldness}%</span>
        </div>
        <div class="matrix-bar-track">
          <div class="matrix-bar-fill" style="width: ${matrix.boldness}%;"></div>
        </div>
        <div class="matrix-labels">
          <span>Sanftes Understatement</span>
          <span>Mutig mit Haltung</span>
        </div>
      </div>
    </div>

    <h2>2. Do's & Don'ts Übersicht (Wortwahl & Begriffsregeln)</h2>
    <table class="rules-table">
      <thead>
        <tr>
          <th style="width: 32%;">Sag das (Do's)</th>
          <th style="width: 32%;">Vermeide das (Don'ts)</th>
          <th style="width: 36%;">Warum / Begründung</th>
        </tr>
      </thead>
      <tbody>
        ${rules
          .map(
            (r) => `
        <tr>
          <td><span class="tag-say">✓ ${r.say}</span></td>
          <td><span class="tag-avoid">✗ ${r.avoid}</span></td>
          <td style="color: rgba(0,0,0,0.7);">${r.reason}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>

    <h2>3. Multi-Channel Copy Best Practices</h2>
    <div class="channel-cards">
      <div class="channel-card">
        <div class="channel-title">🌐 1. Website Hero / Notice Banner</div>
        <div class="channel-content"><strong>${sampleCopy.banner.headline}</strong>\n${sampleCopy.banner.subline}\n\n<em>Button CTA: [${sampleCopy.banner.cta}]</em></div>
      </div>

      <div class="channel-card">
        <div class="channel-title">📱 2. Instagram & LinkedIn Caption</div>
        <div class="channel-content"><strong>${sampleCopy.social.hook}</strong>\n\n${sampleCopy.social.body}\n\n${sampleCopy.social.hashtags.join(" ")}</div>
      </div>

      <div class="channel-card">
        <div class="channel-title">✉️ 3. Kunden-Newsletter / E-Mail</div>
        <div class="channel-content"><strong>Betreff:</strong> ${sampleCopy.newsletter.subject}\n<strong>Preview:</strong> ${sampleCopy.newsletter.preview}\n\n${sampleCopy.newsletter.body}\n\n${sampleCopy.newsletter.signoff}</div>
      </div>

      <div class="channel-card">
        <div class="channel-title">💬 4. Kundensupport / FAQ Snippet</div>
        <div class="channel-content"><em>Situation: ${sampleCopy.support.situation}</em>\n\n${sampleCopy.support.reply}</div>
      </div>
    </div>

    <footer>
      Answer42 Markenwerkstatt Suite · Ausgestellt für ${brandName} · W3C & DTCG konform
    </footer>
  </div>
</body>
</html>`;
}

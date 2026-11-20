// ==============================================================================
// Answer42 Markenwerkstatt Suite - Branchen-Templates & Presets
// ==============================================================================

export interface ColorDef {
  name: string;
  hex: string;
  description: string;
  role?: "primary" | "secondary" | "background" | "accent" | "text";
}

export interface TypoDef {
  role: string;
  font: string;
  styles: string;
}

export interface LogoDef {
  name: string;
  content: string;
  description: string;
}

export interface IconDef {
  name: string;
  content: string;
  category: string;
}

export interface CarouselSlide {
  badge: string;
  title: string;
  body: string;
  highlight?: string;
  visualType?: "statement" | "points" | "quote" | "metric" | "cta";
  points?: string[];
}

export interface BrandTemplate {
  id: string;
  name: string;
  category: "cafe" | "tech" | "bio" | "handwerk";
  categoryLabel: string;
  industry: string;
  tagline: string;
  description: string;
  targetAudience: string;
  values: string;
  toneOfVoice: string;
  colors: ColorDef[];
  typography: TypoDef[];
  logos: LogoDef[];
  icons: IconDef[];
  recommendedMotion: string;
  carouselSlides: CarouselSlide[];
}

export const BRAND_TEMPLATES: Record<string, BrandTemplate> = {
  answer42: {
    id: "answer42",
    name: "Answer 42",
    category: "tech",
    categoryLabel: "KI & Bildung",
    industry: "Künstliche Intelligenz & Digitale Werkzeuge",
    tagline: "Die Antwort auf alles, naja fast.",
    description: "Answer 42 macht KI verständlich und nutzbar: für kleine Unternehmen, Bildung und Menschen, die praktische Antworten suchen. Organische Wortmarke mit Streetwear-Charakter, ruhiges, hochpräzises Layout.",
    targetAudience: "Kleine Unternehmen, Bildungsträger, Schulen, Entwickler und Teams auf der Suche nach alltagstauglichen KI-Lösungen",
    values: "Verständlich, Zugänglich, Ehrlich, Substanziell, Spielerisch-präzise",
    toneOfVoice: "Zugänglich, leicht trockener Humor, substanziell, direkt („KI, die im Alltag hilft.“), niemals pompös",
    recommendedMotion: "kinetic",
    colors: [
      { name: "Navy", hex: "#041222", description: "Aus der SVG: Text, Konturen, Fokus und Verlässlichkeit.", role: "primary" },
      { name: "Aktionsblau", hex: "#0064C9", description: "Ergänzter dunkler Blauton für Buttons, Links und Interaktionen.", role: "secondary" },
      { name: "Off-White", hex: "#F8F7F4", description: "Neutraler, warmer Seiten- und Arbeitsflächenhintergrund.", role: "background" },
      { name: "Türkis", hex: "#43CBC3", description: "Aus der SVG: Große Netzwerkknoten und sparsame Akzente.", role: "accent" },
      { name: "Coral", hex: "#FF705A", description: "Aus der SVG: Lebendige Highlights, Banner und CTA-Impulse.", role: "accent" },
      { name: "Mint", hex: "#C3ECE3", description: "Aus der SVG: Tagline-Unterstrich und weiche Ruheflächen.", role: "background" },
      { name: "Slate", hex: "#465566", description: "Ergänzter Sekundärtext und technische Erläuterungen.", role: "text" },
    ],
    typography: [
      { role: "Große Aussagen & Display", font: "Recursive Sans", styles: "CASL 0.55, MONO 0, Gewicht 780–820" },
      { role: "Fließtext & Leseflächen", font: "IBM Plex Sans", styles: "Offene Formen, 14–17px, Zeilenhöhe 1.65" },
      { role: "Kapitelmarken & Badges", font: "Recursive Mono", styles: "MONO 1, CASL 0, tabular-nums" },
    ],
    logos: [
      {
        name: "Logo Answer 42 (11-2)",
        description: "Brain/Network-Symbol über der organischen Wortmarke mit Tagline.",
        content: `<svg viewBox="0 0 370 258" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <rect width="370" height="258" fill="#F8F7F4" rx="3"/>
  <circle cx="185" cy="85" r="48" fill="none" stroke="#041222" stroke-width="3"/>
  <circle cx="160" cy="70" r="10" fill="#43CBC3"/>
  <circle cx="210" cy="75" r="8" fill="#0086FF"/>
  <circle cx="190" cy="105" r="9" fill="#FF705A"/>
  <path d="M160 70 L210 75 L190 105 Z" stroke="#041222" stroke-width="2.5" fill="none"/>
  <text x="185" y="180" fill="#041222" font-family="'Recursive', sans-serif" font-size="36" font-weight="900" text-anchor="middle" letter-spacing="-1">Answer 42</text>
  <rect x="90" y="196" width="190" height="4" fill="#C3ECE3"/>
  <text x="185" y="218" fill="#465566" font-family="'IBM Plex Sans', sans-serif" font-size="11" text-anchor="middle" letter-spacing="1.2">DIE ANTWORT AUF ALLES, NAJA FAST.</text>
</svg>`,
      },
      {
        name: "Brain / Network Solitär",
        description: "Das Solitär-Symbol aus vernetzten Farb-Knoten und Navy-Kontur.",
        content: `<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="45" fill="#F8F7F4" stroke="#041222" stroke-width="2"/>
  <circle cx="36" cy="40" r="9" fill="#43CBC3"/>
  <circle cx="66" cy="42" r="7" fill="#0086FF"/>
  <circle cx="50" cy="68" r="8" fill="#FF705A"/>
  <path d="M36 40 L66 42 L50 68 Z" stroke="#041222" stroke-width="2.5" fill="none"/>
</svg>`,
      },
    ],
    icons: [
      {
        name: "Icon KI & Tandem",
        category: "System",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="#041222" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8 15s1.5 2 4 2 4-2 4-2"/></svg>`,
      },
      {
        name: "Icon Werkzeug",
        category: "System",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="#041222" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
      },
    ],
    carouselSlides: [
      {
        badge: "ANSWER 42 · 01/06",
        title: "KI, die im Alltag hilft. Ohne leere Versprechen.",
        body: "Wie kleine Unternehmen und Schulen praktische Werkzeuge finden, die sofort Nutzen stiften.",
        visualType: "statement",
      },
      {
        badge: "PRINZIP · 02/06",
        title: "Erklären statt überwältigen",
        body: "Wir bauen Lösungen mit klarer Haltung und transparenten Schnittstellen.",
        points: ["Mensch behält die Letztentscheidung", "DSGVO-konforme lokale Architektur", "Verständliche Sprache statt Hype"],
        visualType: "points",
      },
      {
        badge: "WIRKUNG · 03/06",
        title: "100% Barrierefrei nach WCAG 2.2 AA",
        body: "Geprüfte Kontraste, zugängliche Dokumente und inklusive Benutzeroberflächen für alle Menschen.",
        highlight: "WCAG 2.2 Level AA",
        visualType: "metric",
      },
      {
        badge: "HALTUNG · 04/06",
        title: "„Die Antwort auf alles, naja fast.“",
        body: "Answer 42 Leitmotiv — ehrlich, neugierig und eigenständig.",
        visualType: "quote",
      },
      {
        badge: "PROJEKTWEG · 05/06",
        title: "Vom Gespräch zur einsatzbereiten Lösung",
        body: "Vier iterative Schritte ohne ausufernde Beratungsphasen.",
        points: ["1. Alltagsfrage isolieren", "2. Prototyp in 48 Stunden", "3. Team & Schulung", "4. Kontinuierlicher Ausbau"],
        visualType: "points",
      },
      {
        badge: "START · 06/06",
        title: "Gemeinsam den nächsten Schritt finden",
        body: "Jetzt im Ideenlabor ausprobieren oder direkt Kontakt aufnehmen.",
        highlight: "Projekt anfragen →",
        visualType: "cta",
      },
    ],
  },
  moinkaffee: {
    id: "moinkaffee",
    name: "Moin Kaffee",
    category: "cafe",
    categoryLabel: "Café & Food",
    industry: "Kaffeerösterei & Café",
    tagline: "Röstkultur mit Haltung und echtem Norden.",
    description: "Eine handwerkliche Spezialitätenkaffeerösterei im Norden Deutschlands mit Fokus auf Direkthandel, faire Partnerschaften und kompromisslose Frische.",
    targetAudience: "Qualitätsbewusste Genießer, Kaffeeliebhaber im Alter von 25-60 Jahren, Specialty Cafés und Design-Büros",
    values: "Nachhaltig, Handwerklich, Nordisch-herzlich, Transparent, Kompromisslose Qualität",
    toneOfVoice: "Nahbar, herzlich, nordisch-direkt („Moin“ zur Begrüßung), sachkundig, aber niemals arrogant",
    recommendedMotion: "liquid",
    colors: [
      { name: "Nordisch Tiefblau", hex: "#0F2D4A", description: "Primärfarbe für Tiefe, Meer und ruhige Verlässlichkeit.", role: "primary" },
      { name: "Röstbraun", hex: "#451A03", description: "Sekundärfarbe, Farbton schonend gerösteter Arabica-Bohnen.", role: "secondary" },
      { name: "Milchschaum-Creme", hex: "#FDFBF7", description: "Warmer Leinen-/Off-White Hintergrund.", role: "background" },
      { name: "Sanddorn-Orange", hex: "#D97706", description: "Lebendiger Akzent für Call-to-Actions und Siegel.", role: "accent" },
      { name: "Röstschwarz", hex: "#1C140E", description: "Hoher Kontrast für Fließtexte und Mikro-Details.", role: "text" },
    ],
    typography: [
      { role: "Überschriften & Display", font: "Playfair Display (Serif)", styles: "Bold, Medium" },
      { role: "Fließtext & UI", font: "Plus Jakarta Sans (Sans-Serif)", styles: "Regular, Medium, Semi-Bold" },
      { role: "Herkunftsangaben & Röstgrad", font: "JetBrains Mono (Monospace)", styles: "Regular, Light" },
    ],
    logos: [
      {
        name: "Logo Hauptvariante",
        description: "Rundes Emblem mit integrierter Kaffeetasse, Meereswellen und Sanddorn-Akzenten.",
        content: `<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="200" fill="#0F2D4A" rx="24"/>
  <circle cx="100" cy="90" r="45" fill="none" stroke="#D97706" stroke-width="4"/>
  <path d="M 80,105 C 80,115 120,115 120,105 L 122,85 L 78,85 Z" fill="#FDFBF7" />
  <path d="M 120,90 C 130,90 130,100 120,100" fill="none" stroke="#FDFBF7" stroke-width="3" stroke-linecap="round"/>
  <path d="M 90,78 Q 93,72 90,66" fill="none" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M 100,76 Q 103,70 100,64" fill="none" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M 110,78 Q 113,72 110,66" fill="none" stroke="#D97706" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M 75,102 Q 100,108 125,102" fill="none" stroke="#451A03" stroke-width="3" stroke-linecap="round"/>
  <text x="100" y="165" fill="#FDFBF7" font-family="'Playfair Display', serif" font-size="16" font-weight="bold" text-anchor="middle" letter-spacing="2">MOIN KAFFEE</text>
  <text x="100" y="180" fill="#D97706" font-family="'Plus Jakarta Sans', sans-serif" font-size="8" font-weight="normal" text-anchor="middle" letter-spacing="1">RÖSTKULTUR SEIT 2026</text>
</svg>`,
      },
      {
        name: "Logo Kompakt / Bildmarke",
        description: "Kompakte Bildmarke in Form einer stilisierten Kaffeebohne mit einer Küstenwelle als Kernnaht.",
        content: `<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="45" fill="#0F2D4A" />
  <path d="M 50,20 C 70,30 70,70 50,80 C 30,70 30,30 50,20 Z" fill="#451A03" />
  <path d="M 50,20 Q 42,40 50,50 T 50,80" fill="none" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
</svg>`,
      },
    ],
    icons: [
      {
        name: "Icon Kaffeebohne",
        category: "Kaffee & Handwerk",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 2C17.5 5 17.5 19 12 22C6.5 19 6.5 5 12 2Z" fill="none" />
  <path d="M12 2C10 7 14 12 12 17" />
</svg>`,
      },
      {
        name: "Icon Segelschiff",
        category: "Maritim",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M2 22h20" />
  <path d="M10 2v16" />
  <path d="M10 5s4 1 6 3-4 5-6 5" />
  <path d="M4 18c2-3 8-3 10 0Z" />
</svg>`,
      },
      {
        name: "Icon Dampfende Tasse",
        category: "Kaffee & Handwerk",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
  <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
  <path d="M6 2v2" />
  <path d="M10 2v2" />
  <path d="M14 2v2" />
</svg>`,
      },
    ],
    carouselSlides: [
      {
        badge: "SPEZIALITÄTENKAFFEE · 01/06",
        title: "Kaffee ist kein Treibstoff. Kaffee ist Handwerk.",
        body: "Warum industriell geröstete Bohnen dein Geschmackserlebnis zerstören — und wie schonende Trommelröstung Aromen freisetzt.",
        visualType: "statement",
      },
      {
        badge: "DIE URSACHE · 02/06",
        title: "Industrie-Schock vs. Trommel-Ruhe",
        body: "Großkonzerne rösten in 90 Sekunden bei 600 Grad. Wir geben jeder Bohne 14 bis 18 Minuten behutsame Zeit.",
        points: ["Keine verbrannten Gerbstoffe", "Vollmundige Frucht- und Schokoladennote", "Schont Magen und Umwelt"],
        visualType: "points",
      },
      {
        badge: "TRANSPARENZ · 03/06",
        title: "Direkthandel ohne Zwischenhändler",
        body: "100% unserer Rohbohnen stammen von Kleinbauernkooperativen, denen wir bis zu 80% über Weltmarktniveau zahlen.",
        highlight: "80% über Weltmarkt",
        visualType: "metric",
      },
      {
        badge: "UNSERE PHILOSOPHIE · 04/06",
        title: "„Ein guter Kaffee beginnt mit Respekt vor Mensch und Pflanze.“",
        body: "Lars Hansen, Röstmeister bei Moin Kaffee",
        visualType: "quote",
      },
      {
        badge: "PROBIERPAKET · 05/06",
        title: "Finde deinen persönlichen Lieblingsrost",
        body: "Drei handverlesene Sorten, röstfrisch verpackt mit Aromaventil und Herkunftskarte.",
        points: ["Küstengold (Mild & Nussig)", "Sturmflut (Kräftig & Dunkel)", "Nordlicht (Fruchtig & Komplex)"],
        visualType: "points",
      },
      {
        badge: "JETZT TESTEN · 06/06",
        title: "Probierpaket mit 15% Willkommensrabatt",
        body: "Bestelle direkt auf moinkaffee.de — frisch geröstet innerhalb von 48 Stunden bei dir zu Hause.",
        highlight: "Code: NORDISCH15",
        visualType: "cta",
      },
    ],
  },

  boernersolutions: {
    id: "boernersolutions",
    name: "Börner Solutions",
    category: "tech",
    categoryLabel: "Tech & Software",
    industry: "IT-Consulting & Software-Architektur",
    tagline: "Architecting Trust. Skalierbare Cloud-Systeme für den Mittelstand.",
    description: "Erstklassige Software-Architektur und strategische IT-Beratung für den gehobenen Mittelstand mit Fokus auf Skalierbarkeit, Ausfallsicherheit und Cloud-Native.",
    targetAudience: "Entscheidungsträger im Mittelstand, CIOs, CTOs, Tech-Leads und wachsende Scale-ups",
    values: "Präzise, Zukunftssicher, Transparent, Partnerschaftlich, Exzellenz",
    toneOfVoice: "Professionell, sachlich, vorausschauend, Vertrauen erweckend und datenbasiert",
    recommendedMotion: "kinetic",
    colors: [
      { name: "Deep Navy", hex: "#0F172A", description: "Primärfarbe für Stabilität, Reife und Tiefe.", role: "primary" },
      { name: "Vibrant Cyan", hex: "#0EA5E9", description: "Technologie, Präzision und Innovation.", role: "secondary" },
      { name: "Clean Tech Slate", hex: "#F8FAFC", description: "Kristallklares, modernes Off-White.", role: "background" },
      { name: "Signal-Orange", hex: "#F97316", description: "Akzent für Call-to-Actions und Warnsignale.", role: "accent" },
      { name: "Code Dark", hex: "#020617", description: "Tiefschwarz für Monospace-Code und Überschriften.", role: "text" },
    ],
    typography: [
      { role: "Überschriften & Headlines", font: "Inter (Sans-Serif)", styles: "Semi-Bold, Extra-Bold" },
      { role: "Code & Metriken", font: "JetBrains Mono (Monospace)", styles: "Regular, Medium" },
      { role: "Fließtext", font: "Plus Jakarta Sans (Sans-Serif)", styles: "Regular, Medium" },
    ],
    logos: [
      {
        name: "Logo Hex-Node",
        description: "Modernes hexagonales Emblem mit Datenleitungen und einem orangefarbenen Kern-Node.",
        content: `<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="200" fill="#0F172A" rx="20"/>
  <path d="M 60,60 L 100,40 L 140,60 L 140,110 L 100,130 L 60,110 Z" fill="none" stroke="#0EA5E9" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="100" cy="85" r="15" fill="#F97316" />
  <path d="M 100,40 L 100,70" fill="none" stroke="#F8FAFC" stroke-width="3" stroke-dasharray="3 3"/>
  <path d="M 60,110 L 100,85" fill="none" stroke="#F8FAFC" stroke-width="3" stroke-dasharray="3 3"/>
  <path d="M 140,110 L 100,85" fill="none" stroke="#F8FAFC" stroke-width="3" stroke-dasharray="3 3"/>
  <text x="100" y="165" fill="#F8FAFC" font-family="'Inter', sans-serif" font-size="14" font-weight="bold" text-anchor="middle" letter-spacing="1.5">BÖRNER SOLUTIONS</text>
  <text x="100" y="180" fill="#0EA5E9" font-family="'JetBrains Mono', monospace" font-size="7" text-anchor="middle">> ARCHITECTING TRUST</text>
</svg>`,
      },
    ],
    icons: [
      {
        name: "Icon Cloud Node",
        category: "Cloud Tech",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M17.5 19A5.5 5.5 0 0 0 18 8.02a1 1 0 0 0-.96-.73l-1-.08A7 7 0 0 0 2.12 12a1 1 0 0 0 .96.73h14.42Z" />
</svg>`,
      },
      {
        name: "Icon Code Brackets",
        category: "Software",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <polyline points="16 18 22 12 16 6" />
  <polyline points="8 6 2 12 8 18" />
</svg>`,
      },
    ],
    carouselSlides: [
      {
        badge: "ARCHITEKTUR-INSIGHT · 01/06",
        title: "Monolith oder Microservices? Die falsche Debatte.",
        body: "Warum 80% aller Migrationsprojekte scheitern — und wie modulare Monolithen Millionen an Cloud-Kosten sparen.",
        visualType: "statement",
      },
      {
        badge: "DAS PROBLEM · 02/06",
        title: "Verfrühte Komplexität erstickt Teams",
        body: "Startups und Mittelständler verteilen 5 Entwickler auf 20 Microservices und verbringen 70% ihrer Zeit mit Netzwerk-Debugging.",
        points: ["Netzwerklatenz statt Geschäftslogik", "Verteilte Transaktions-Albträume", "Unüberschaubare AWS/Azure Rechnungen"],
        visualType: "points",
      },
      {
        badge: "DIE METHODE · 03/06",
        title: "Pragmatische Modularisierung",
        body: "Klare Domain-Driven-Design Grenzen innerhalb einer einheitlichen Deployment-Einheit, bis Skalierung zwingend Trennung erfordert.",
        highlight: "-45% Cloudkosten",
        visualType: "metric",
      },
      {
        badge: "LEITSATZ · 04/06",
        title: "„Erst die Fachdomäne meistern. Dann die Netzwerktopologie verkomplizieren.“",
        body: "Friedrich Börner, Lead Enterprise Architect",
        visualType: "quote",
      },
      {
        badge: "DER FAHRPLAN · 05/06",
        title: "Unser 3-Wochen Cloud-Architektur Audit",
        body: "Wir analysieren Codebase, CI/CD und Deployment-Kosten mit konkretem Refactoring-Report.",
        points: ["Bottleneck-Analyse & Latenz-Heatmap", "Sicherheits- & IAM Audit", "Konkreter Migrations-Backlog"],
        visualType: "points",
      },
      {
        badge: "CALL TO ACTION · 06/06",
        title: "Kostenloses 30-Minuten Architektur-Erstgespräch",
        body: "Buchen Sie Ihren Slot direkt unter boerner-solutions.de/audit",
        highlight: "Audit anfordern →",
        visualType: "cta",
      },
    ],
  },

  auracosmetics: {
    id: "auracosmetics",
    name: "Aura Cosmetics",
    category: "bio",
    categoryLabel: "Bio & Natur",
    industry: "Naturkosmetik & Wellness",
    tagline: "Reine Natur für deine persönliche Ausstrahlung.",
    description: "Minimalistische Kosmetiklinie aus 100% Bio-Inhaltsstoffen. Bringt innere Ruhe, Frische und die natürliche Aura zum Vorschein.",
    targetAudience: "Achtsame, umweltbewusste Konsumenten, Premium Wellness-Salons, 20-50 Jahre",
    values: "Natürlich, Ästhetisch, Achtsam, Vegan, Puristisch",
    toneOfVoice: "Sanft, poetisch, entschleunigend, liebevoll und transparent im Detail",
    recommendedMotion: "editorial",
    colors: [
      { name: "Zartes Salbei", hex: "#A3B19B", description: "Primärfarbe für Natur, Heilung und Regeneration.", role: "primary" },
      { name: "Puder-Rosa", hex: "#F3E1DC", description: "Warmer Hautton-Hintergrund für Sanftheit.", role: "background" },
      { name: "Tiefes Waldgrün", hex: "#1F2E22", description: "Textfarbe, sorgt für exzellente Lesbarkeit.", role: "secondary" },
      { name: "Aura-Gold", hex: "#D4AF37", description: "Schimmernder Akzent für Edles und Siegel.", role: "accent" },
      { name: "Erdschwarz", hex: "#162018", description: "Tiefes Grün-Schwarz für Typografie.", role: "text" },
    ],
    typography: [
      { role: "Überschriften & Poesie", font: "Cormorant Garamond (Serif)", styles: "Light, Italic" },
      { role: "Fließtext & Labels", font: "Montserrat (Sans-Serif)", styles: "Light, Regular, Medium" },
    ],
    logos: [
      {
        name: "Logo Aura-Linie",
        description: "Minimalistisches Blattemblem mit schimmernden Aurenpunkten.",
        content: `<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="200" fill="#F3E1DC" rx="30"/>
  <path d="M 100,40 C 130,40 140,80 100,120 C 60,80 70,40 100,40 Z" fill="none" stroke="#1F2E22" stroke-width="2.5"/>
  <path d="M 100,60 C 115,70 115,90 100,105 C 85,90 85,70 100,60 Z" fill="#A3B19B" opacity="0.6" />
  <circle cx="100" cy="30" r="3" fill="#D4AF37" />
  <circle cx="140" cy="80" r="2.5" fill="#D4AF37" />
  <circle cx="60" cy="80" r="2" fill="#D4AF37" />
  <text x="100" y="155" fill="#1F2E22" font-family="'Cormorant Garamond', serif" font-size="18" font-style="italic" text-anchor="middle" letter-spacing="3">Aura</text>
  <text x="100" y="172" fill="#1F2E22" font-family="'Montserrat', sans-serif" font-size="7" font-weight="300" text-anchor="middle" letter-spacing="4">NATURAL COSMETICS</text>
</svg>`,
      },
    ],
    icons: [
      {
        name: "Icon Lotus",
        category: "Botanisch",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 22C12 22 17 17 17 12C17 9 15 8 12 5C9 8 7 9 7 12C7 17 12 22 12 22Z" />
  <path d="M12 22C12 22 21 18 21 12C21 7.5 17 7 12 5C7 7 3 7.5 3 12C3 18 12 22 12 22Z" />
</svg>`,
      },
    ],
    carouselSlides: [
      {
        badge: "NATURREINHEIT · 01/06",
        title: "Weniger Wirkstoffe. Höhere Wirksamkeit.",
        body: "Warum herkömmliche Kosmetik mit 40 chemischen Füllstoffen deine Hautbarriere schwächt.",
        visualType: "statement",
      },
      {
        badge: "INHALTSSTOFFE · 02/06",
        title: "Was wir konsequent weglassen",
        body: "Keine Parabene, keine Mikroplastik-Polymere, keine künstlichen Duftöle.",
        points: ["100% Kaltgepresste Bio-Öle", "Wildkräuter-Extrakte aus kontrolliertem Anbau", "Ecocert & Vegan zertifiziert"],
        visualType: "points",
      },
      {
        badge: "REINHEITSGRAD · 03/06",
        title: "0% Synthetik, 100% Wirksamkeit",
        body: "Rein pflanzliche Rezepturen, die den hauteigenen pH-Wert respektieren und stimulieren.",
        highlight: "100% Botanisch",
        visualType: "metric",
      },
      {
        badge: "PHILOSOPHIE · 04/06",
        title: "„Hautpflege ist kein Überdecken, sondern liebevolle Nahrung für den Körper.“",
        body: "Helena Rost, Botanikerin & Gründerin Aura",
        visualType: "quote",
      },
      {
        badge: "DIE PFLEGEROUTINE · 05/06",
        title: "Das 3-Schritte Ritual am Morgen",
        body: "Sanfte Reinigung, Rosenwasser-Hydratisierung und zwei Tropfen nährendes Nachtkerzen-Elixier.",
        points: ["Schritt 1: Sanftes Reinigungsmousse", "Schritt 2: Botanisches Blüten-Hydrolat", "Schritt 3: Nährendes Aura-Gesichtsöl"],
        visualType: "points",
      },
      {
        badge: "ENTDECKEN · 06/06",
        title: "Erlebe die Aura-Pflegeroutine",
        body: "Jetzt Entdecker-Set ansehen auf auracosmetics.de",
        highlight: "Entdecker-Set entdecken →",
        visualType: "cta",
      },
    ],
  },

  holzwerk: {
    id: "holzwerk",
    name: "Holzwerk Meistermanufaktur",
    category: "handwerk",
    categoryLabel: "Handwerk & Bau",
    industry: "Möbelbau, Massivholz & Restaurierung",
    tagline: "Möbel für Generationen. Gewachsen im Wald, vollendet von Hand.",
    description: "Traditioneller Meisterbetrieb für maßgefertigte Massivholzmöbel, denkmalgerechte Holzrestaurierung und zeitloses Innendesign.",
    targetAudience: "Bauherren, Architekten, Design-Liebhaber und Familien, die langlebige Werte schätzen",
    values: "Ehrlich, Beständig, Handwerklich exzellent, Nachhaltig, Meisterhaft",
    toneOfVoice: "Geerdet, bodenständig, kompetent, herzlich und voller Respekt für das Naturmaterial",
    recommendedMotion: "bauhaus",
    colors: [
      { name: "Eichen-Dunkel", hex: "#2E1F14", description: "Primärfarbe, symbolisiert altes geräuchertes Eichenholz.", role: "primary" },
      { name: "Warmes Zeder", hex: "#8A5432", description: "Sekundärfarbe für warme Hobelspäne und lebendige Maserung.", role: "secondary" },
      { name: "Hobel-Leinen", hex: "#F5EFE6", description: "Heller, warmer Holz- und Papierhintergrund.", role: "background" },
      { name: "Messing-Glanz", hex: "#C8963E", description: "Edler Akzent für Scharniere, Beschläge und Zunftsiegel.", role: "accent" },
      { name: "Graphit-Schwarz", hex: "#1A1512", description: "Tiefer Kontrast für Schriften und Strichzeichnungen.", role: "text" },
    ],
    typography: [
      { role: "Überschriften & Marke", font: "Fraunces (Serif)", styles: "Bold, Semi-Bold" },
      { role: "Fließtext & Daten", font: "Inter (Sans-Serif)", styles: "Regular, Medium" },
      { role: "Maßangaben & Werkstattzettel", font: "Space Mono (Monospace)", styles: "Regular" },
    ],
    logos: [
      {
        name: "Logo Zunftmarke",
        description: "Geometrisches Zunft-Emblem aus Hobel, Holzmaserung und Schwalbenschwanzverbindung.",
        content: `<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="200" fill="#2E1F14" rx="20"/>
  <!-- Schwalbenschwanz-Geometrie -->
  <polygon points="70,50 130,50 115,100 85,100" fill="none" stroke="#C8963E" stroke-width="4" stroke-linejoin="round"/>
  <line x1="100" y1="50" x2="100" y2="130" stroke="#C8963E" stroke-width="3"/>
  <circle cx="100" cy="115" r="8" fill="#8A5432"/>
  <!-- Jahresringe Bogen -->
  <path d="M 60,110 A 50,50 0 0,0 140,110" fill="none" stroke="#F5EFE6" stroke-width="2.5" stroke-dasharray="4 3"/>
  <text x="100" y="162" fill="#F5EFE6" font-family="'Fraunces', serif" font-size="14" font-weight="bold" text-anchor="middle" letter-spacing="2">HOLZWERK</text>
  <text x="100" y="178" fill="#C8963E" font-family="'Inter', sans-serif" font-size="7" font-weight="600" text-anchor="middle" letter-spacing="1.5">MEISTERMANUFAKTUR</text>
</svg>`,
      },
    ],
    icons: [
      {
        name: "Icon Hobel",
        category: "Handwerk",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M3 18h18" />
  <path d="M6 18l3-8h6l3 8" />
  <path d="M12 10V6" />
</svg>`,
      },
      {
        name: "Icon Jahresringe",
        category: "Holz",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <circle cx="12" cy="12" r="10" />
  <circle cx="12" cy="12" r="6" />
  <circle cx="12" cy="12" r="2" />
</svg>`,
      },
    ],
    carouselSlides: [
      {
        badge: "HANDWERKSTRADITION · 01/06",
        title: "Warum Möbel aus Spanplatten nach 5 Jahren auf dem Sperrmüll landen.",
        body: "Die Wahrheit über Leim, Plastikfurniere und billige Schrauben — und wie echte Schwalbenschwanz-Verbindungen Generationen überdauern.",
        visualType: "statement",
      },
      {
        badge: "MASSIVHOLZ VS. PRESSSPAN · 02/06",
        title: "Der Unterschied, den man riecht und spürt",
        body: "Echtes Holz atmet, reguliert das Raumklima und lässt sich nach Jahrzehnten abschleifen wie am ersten Tag.",
        points: ["100% Mondholz aus heimischen Forsten", "Natürliche Öle statt giftiger Lacke", "Formstabil gefügte Zapfenverbindungen"],
        visualType: "points",
      },
      {
        badge: "LEBENSDAUER · 03/06",
        title: "100+ Jahre Nutzungsdauer",
        body: "Ein Massivholztisch aus unserer Manufaktur überlebt Generationen und gewinnt mit den Jahren an Charakter.",
        highlight: "100+ Jahre Garantie",
        visualType: "metric",
      },
      {
        badge: "WERKSTATT-KODEX · 04/06",
        title: "„Wir bauen nicht für den nächsten Umzug. Wir bauen für die Enkelkinder.“",
        body: "Johannes Weber, Schreinermeister in 4. Generation",
        visualType: "quote",
      },
      {
        badge: "DER WEG ZUM UNIKAT · 05/06",
        title: "In 4 Schritten zu deinem Meisterstück",
        body: "Von der Auswahl des Stammholzes im Sägewerk bis zur Montage bei dir zu Hause.",
        points: ["1. Holz- & Maserungsauswahl", "2. CAD-Entwurf & Maßanpassung", "3. Handarbeit an der Hobelbank", "4. Veredelung mit Bienenwachs"],
        visualType: "points",
      },
      {
        badge: "BERATUNGSTERMIN · 06/06",
        title: "Besuche unsere Werkstatt im Allgäu",
        body: "Vereinbare eine unverbindliche Holzmusterschau auf holzwerk-manufaktur.de",
        highlight: "Werkstatt-Termin buchen →",
        visualType: "cta",
      },
    ],
  },

  morgenstern: {
    id: "morgenstern",
    name: "Morgenstern Naturgärten",
    category: "bio",
    categoryLabel: "Bio & Garten",
    industry: "Naturnahe Gartengestaltung & Landschaftsbau",
    tagline: "Gärten, die weiterdenken. Planung mit Haltung.",
    description: "Eine Gartenmanufaktur, die lebendige, klimaangepasste Außenräume gestaltet — sorgfältig geplant und mit Liebe zur Natur umgesetzt.",
    targetAudience: "Menschen mit eigenem Garten, die Ästhetik und Artenvielfalt zusammenbringen möchten",
    values: "Warm, geerdet, präzise, artenreich, saisonal",
    toneOfVoice: "Zuversichtlich, kenntnisreich und nahbar. Konkret statt belehrend.",
    recommendedMotion: "minimal",
    colors: [
      { name: "Waldgrün", hex: "#244639", description: "Primärfarbe für Beständigkeit und tiefes Blattgrün.", role: "primary" },
      { name: "Salbei", hex: "#9BAA82", description: "Sekundärfarbe für sanfte Übergänge und Schatten.", role: "secondary" },
      { name: "Leinen", hex: "#F4F1E8", description: "Ruhiger, natürlicher Leinen-Hintergrund.", role: "background" },
      { name: "Terrakotta", hex: "#C66B4E", description: "Akzentfarbe, sonnengewärmte Erde und Ziegel.", role: "accent" },
      { name: "Tinte", hex: "#252B25", description: "Tiefes Pflanzenschwarz für Fließtext.", role: "text" },
    ],
    typography: [
      { role: "Überschriften", font: "Fraunces / Serif", styles: "Ruhige Serifenschrift mit offenem Duktus" },
      { role: "Fließtext", font: "Plus Jakarta Sans", styles: "Neutrale Grotesk, mindestens 16px" },
    ],
    logos: [
      {
        name: "Logo Morgenstern Botanik",
        description: "Abstrahierter Morgenstern aus Sonne, Blatt und Weg.",
        content: `<svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="200" fill="#244639" rx="20"/>
  <circle cx="100" cy="85" r="30" fill="none" stroke="#9BAA82" stroke-width="4"/>
  <path d="M 100,50 C 120,70 120,100 100,120 C 80,100 80,70 100,50 Z" fill="#C66B4E" />
  <path d="M 60,110 Q 100,90 140,110" fill="none" stroke="#F4F1E8" stroke-width="3" stroke-linecap="round"/>
  <text x="100" y="165" fill="#F4F1E8" font-family="serif" font-size="14" font-weight="bold" text-anchor="middle" letter-spacing="2">MORGENSTERN</text>
  <text x="100" y="180" fill="#9BAA82" font-family="sans-serif" font-size="7" text-anchor="middle" letter-spacing="1">NATURGÄRTEN</text>
</svg>`,
      },
    ],
    icons: [
      {
        name: "Icon Blatt",
        category: "Garten",
        content: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
</svg>`,
      },
    ],
    carouselSlides: [
      {
        badge: "NATURGARTEN · 01/06",
        title: "Schottergärten heizen Städte auf. Naturgärten kühlen sie ab.",
        body: "Wie eine durchdachte Pflanzenauswahl 8 Grad Temperaturunterschied im Sommer bewirkt — und Schmetterlinge zurückbringt.",
        visualType: "statement",
      },
      {
        badge: "KLIMAANPASSUNG · 02/06",
        title: "Trockenresistente Stauden statt englischem Rasen",
        body: "Monatelang gießen gehört der Vergangenheit an. Wir planen Pflanzengemeinschaften, die tiefe Wurzeln schlagen.",
        points: ["80% weniger Wasserbedarf", "Ganzjährige Blütenfolge für Insekten", "Kein Kunstdünger oder Gift"],
        visualType: "points",
      },
      {
        badge: "ARTENVIELFALT · 03/06",
        title: "+400% mehr Insektenarten",
        body: "Wissenschaftliche Begleitung bestätigt: Heimische Wildpflanzen sind Lebensraum für Wildbienen und Vögel.",
        highlight: "+400% Biodiversität",
        visualType: "metric",
      },
      {
        badge: "HALTUNG · 04/06",
        title: "„Wir zwingen der Natur keinen Willen auf. Wir schaffen den Rahmen, in dem sie aufblühen kann.“",
        body: "Clara Morgenstern, Landschaftsarchitektin",
        visualType: "quote",
      },
      {
        badge: "PROJEKTABLAUF · 05/06",
        title: "Von der Bodenanalyse zum blühenden Refugium",
        body: "Vier Phasen für einen Garten, der mit den Jahren schöner wird.",
        points: ["1. Boden- & Lichtanalyse", "2. Pflanzplan & Wasserführung", "3. Naturstein- & Pflanzarbeiten", "4. Begleitende Entwicklungspflege"],
        visualType: "points",
      },
      {
        badge: "KONTAKT · 06/06",
        title: "Jetzt Herbst-Planung für die nächste Saison sichern",
        body: "Termine für Vor-Ort-Begehungen unter morgenstern-gaerten.de anfragen.",
        highlight: "Gartenberatung anfragen →",
        visualType: "cta",
      },
    ],
  },
};

export function generateDesignMd(template: BrandTemplate, version = "1.0"): string {
  const dateStr = new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
  
  return `# DESIGN.md — ${template.name}

> Version ${version} · Arbeitsstand · ${dateStr}
> Status: Aktiv · Answer42 Markenwerkstatt Suite

## 1. Markenkern & Strategie
* **Firma / Vorhaben:** ${template.name}
* **Branche:** ${template.industry}
* **Claim:** ${template.tagline}
* **Kurzbeschreibung:** ${template.description}
* **Zielgruppe:** ${template.targetAudience}
* **Werte:** ${template.values}

---

## 2. Visuelle Identität

### Farbpalette & Kontraste
${template.colors.map((c) => `- **${c.name}** (${c.hex}): ${c.description} [Rolle: ${c.role ?? "neutral"}]`).join("\n")}

### Typografie & Hierarchien
${template.typography.map((t) => `- **${t.role}**: ${t.font} (${t.styles})`).join("\n")}

---

## 3. Logo & Wort-Bild-Marke
* **Konzept:** Eine nahtlose Synthese aus Symbolik, Typografie und Markenhaltung.
* **Schutzraum:** Mindestens 25% der Gesamtbreite um das Logo freihalten.
* **Mindestgrößen:** Digital: 24px x 24px (Symbol) bzw. 120px (Wortmarke). Druck: 12mm x 12mm.
* **Regeln:** Keine unerlaubten Verzerrungen, keine Schlagschatten, keine Farbverläufe außerhalb der Spezifikation.

---

## 4. Sprache, Tonalität & Töne
* **Tonalität:** ${template.toneOfVoice}
* **Do's & Formulierungen:**
  - Authentisch, konkret und zielgruppengerecht sprechen.
  - Klare, substanzielle Aussagen statt generischer Werbefloskeln.
* **Don'ts:**
  - Kalte Bürokratensprache, unbegründete Superlative und austauschbare Marketing-Claims.

---

## 5. 3D & Motion Leitfaden
* **Empfohlener Motion-Stil:** ${template.recommendedMotion.toUpperCase()}
* **Bewegungsprinzip:** Sanfte Ease-Out Kurven, organische Rhythmen, Rücksichtnahme auf prefers-reduced-motion.

---

## 6. Social Media & Content-Strategie
* **Carousel-Hook:** ${template.carouselSlides[0]?.title ?? "Kernaussage der Marke"}
* **Key-Message:** ${template.carouselSlides[1]?.body ?? "Problemlösung"}
* **Call-to-Action:** ${template.carouselSlides[template.carouselSlides.length - 1]?.title ?? "Jetzt anfragen"}

---

## 7. Offene Entscheidungen & Backlog
- [x] Grundlegende Gestaltungsrichtung und Werte definiert
- [ ] Schutzmarkenanmeldung und Domainrechte final abstimmen
- [ ] Druckfarbraum CMYK für Geschäftsausstattung im Proof abgleichen
- [ ] 3D-Produktpackaging und Social-Media Slides exportieren
`;
}

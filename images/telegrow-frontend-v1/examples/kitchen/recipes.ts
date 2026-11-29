import { Recipe } from '../types';

export const INITIAL_RECIPES: Recipe[] = [
  {
    id: "recipe_001",
    name: "Perfekte Cannabutter",
    difficulty: "medium",
    prepTime: 20,
    cookTime: 180,
    totalTime: 210,
    servings: 200,
    category: "base",
    tags: ["butter", "basis", "backen", "klassiker"],
    baseOilAmountMl: 250,
    ingredients: [
      {
        item: "Cannabis-Blüten",
        amount: 7,
        unit: "g",
        note: "fein gemahlen"
      },
      {
        item: "Butter (ungesalzen)",
        amount: 250,
        unit: "g",
        note: "hochwertige Markenbutter"
      },
      {
        item: "Wasser",
        amount: 250,
        unit: "ml",
        note: "zum Schutz vor Verbrennung"
      }
    ],
    equipment: [
      "Backofen",
      "Backblech & Backpapier",
      "Topf (mittelgroß)",
      "Küchenthermometer",
      "Kaffeefilter oder Käsetuch",
      "Behälter mit Deckel"
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Decarboxylierung (Aktivierung)",
        description: "Heize den Backofen auf 110°C (Ober-/Unterhitze) vor. Lege das Backpapier auf das Backblech. Verteile das gemahlene Cannabis gleichmäßig darauf.",
        timer: {
          duration: 40,
          unit: "minutes",
          label: "Decarboxylierung läuft",
          alert: "Cannabis ist jetzt aktiviert! Nicht verbrennen lassen."
        },
        temperature: 110,
        tips: "Das Cannabis sollte leicht goldbraun werden, keinesfalls schwarz!"
      },
      {
        stepNumber: 2,
        title: "Butter schmelzen",
        description: "Gib die Butter und das Wasser in den Topf. Erhitze bei mittlerer Hitze, bis die Butter geschmolzen ist.",
        timer: null,
        temperature: null,
        tips: "Das Wasser verhindert, dass die Butter zu heiß wird und das THC zerstört."
      },
      {
        stepNumber: 3,
        title: "Cannabis hinzufügen",
        description: "Füge das decarboxylierte Cannabis zur geschmolzenen Butter hinzu. Rühre gut um.",
        timer: null,
        temperature: null,
        tips: "Die Mischung sollte leicht köcheln, NICHT kochen!"
      },
      {
        stepNumber: 4,
        title: "Infusion köcheln lassen",
        description: "Lasse die Mischung bei kleinster Hitze (max. 85°C) köcheln. Gelegentlich umrühren.",
        timer: {
          duration: 120,
          unit: "minutes",
          label: "Infusion läuft",
          alert: "Infusion fertig! Zeit zum Abseihen."
        },
        temperature: 85,
        tips: "Temperatur kontrollieren! Über 100°C zerstört THC."
      },
      {
        stepNumber: 5,
        title: "Abseihen",
        description: "Lege den Kaffeefilter oder das Käsetuch über einen Behälter. Gieße die Mischung langsam durch. Drücke den Rest vorsichtig aus.",
        timer: {
          duration: 15,
          unit: "minutes",
          label: "Abkühlphase",
          alert: "Butter abgekühlt - ab in den Kühlschrank!"
        },
        temperature: null,
        tips: "Nicht zu stark auspressen - das macht die Butter trüb."
      },
      {
        stepNumber: 6,
        title: "Abkühlen lassen",
        description: "Decke den Behälter ab und stelle ihn für mindestens 2 Stunden in den Kühlschrank, bis die Butter fest ist.",
        timer: {
          duration: 120,
          unit: "minutes",
          label: "Butter festigt sich",
          alert: "Cannabutter ist fertig!"
        },
        temperature: 4,
        tips: "Das Wasser setzt sich unten ab - einfach abgießen!"
      }
    ],
    storage: {
      fridge: "2-3 Wochen luftdicht verpackt",
      freezer: "bis zu 6 Monate",
      note: "Immer beschriften mit Datum und THC-Gehalt!"
    },
    warnings: [
      "Temperatur niemals über 100°C steigen lassen",
      "Gut lüften - intensiver Geruch!",
      "Außerhalb der Reichweite von Kindern aufbewahren"
    ]
  },
  {
    id: "recipe_002",
    name: "THC-Schokoladen-Tafeln",
    difficulty: "easy",
    prepTime: 15,
    cookTime: 5,
    totalTime: 20,
    servings: 12,
    category: "sweet",
    tags: ["schokolade", "no-bake", "anfaenger", "praecise-dosierung"],
    baseOilAmountMl: 30,
    ingredients: [
      {
        item: "Zartbitterschokolade",
        amount: 200,
        unit: "g",
        note: "mind. 70% Kakao"
      },
      {
        item: "Cannabis-MCT-Öl oder Kokosöl",
        amount: 30,
        unit: "ml",
        note: "infundiert (berechnet)",
        isInfusedOil: true
      },
      {
        item: "Meersalz (optional)",
        amount: 1,
        unit: "prise",
        note: "für den Geschmack"
      }
    ],
    equipment: [
      "Wasserbad oder Mikrowelle",
      "Silikonform (12 Fächer)",
      "Rührlöffel",
      "Kühlschrank"
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Schokolade schmelzen",
        description: "Brich die Schokolade in kleine Stücke. Schmelze sie im Wasserbad bei max. 45°C oder in der Mikrowelle (30-Sekunden-Intervalle).",
        timer: {
          duration: 5,
          unit: "minutes",
          label: "Schokolade schmelzen",
          alert: "Schokolade ist geschmolzen!"
        },
        temperature: 45,
        tips: "Nicht überhitzen - Schokolade kann 'stocken'!"
      },
      {
        stepNumber: 2,
        title: "Cannabis-Öl hinzufügen",
        description: "Nimm die Schokolade vom Herd. Rühre das Cannabis-Öl langsam unter. Füge eine Prise Salz hinzu.",
        timer: null,
        temperature: null,
        tips: "Gründlich mischen für gleichmäßige Verteilung!"
      },
      {
        stepNumber: 3,
        title: "In Formen füllen",
        description: "Gieße die Mischung gleichmäßig in die Silikonform. Klopfe die Form leicht auf die Arbeitsfläche, um Luftblasen zu entfernen.",
        timer: null,
        temperature: null,
        tips: "Für Marmorierung: Weiße Schokolade dazu geben!"
      },
      {
        stepNumber: 4,
        title: "Kühlen",
        description: "Stelle die Form für mindestens 1 Stunde in den Kühlschrank, bis die Schokolade vollständig fest ist.",
        timer: {
          duration: 60,
          unit: "minutes",
          label: "Schokolade festigt sich",
          alert: "THC-Schokolade ist fertig!"
        },
        temperature: 4,
        tips: "Nicht ins Gefrierfach - kann Kondenswasser bilden!"
      },
      {
        stepNumber: 5,
        title: "Ausformen & Beschriften",
        description: "Drücke die Schokoladen vorsichtig aus der Form. Beschrifte sie mit dem THC-Gehalt pro Stück.",
        timer: null,
        temperature: null,
        tips: "In luftdichter Dose im Kühlschrank aufbewahren!"
      }
    ],
    dosageCalculation: {
      formula: "Gesamt-THC im Öl / 12 Stücke",
      example: "30ml Öl mit 300mg THC = 25mg pro Stück"
    },
    storage: {
      fridge: "2-3 Wochen luftdicht",
      freezer: "nicht empfohlen",
      note: "Bei Raumtemperatur schmilzt das Öl aus!"
    },
    variations: [
      "Mit Nüssen oder getrockneten Früchten toppen",
      "Weiße Schokolade für milderen Geschmack",
      "Chili-Flocken für Extra-Kick"
    ]
  },
  {
    id: "recipe_003",
    name: "Präzise THC-Gummies",
    difficulty: "hard",
    prepTime: 20,
    cookTime: 15,
    totalTime: 35,
    servings: 20,
    category: "candy",
    tags: ["gummies", "profi", "viral", "praecise-dosierung", "vegan-option"],
    baseOilAmountMl: 15,
    ingredients: [
      {
        item: "Fruchtsaft (100%)",
        amount: 120,
        unit: "ml",
        note: "z.B. Kirsche, Orange, Traube"
      },
      {
        item: "Gelatine (oder Agar-Agar für vegan)",
        amount: 30,
        unit: "g",
        note: "hochwertige Lebensmittelqualität"
      },
      {
        item: "Cannabis-MCT-Öl",
        amount: 15,
        unit: "ml",
        note: "infundiert, geschmacksneutral",
        isInfusedOil: true
      },
      {
        item: "Honig oder Agavendicksaft",
        amount: 30,
        unit: "ml",
        note: "nach Geschmack"
      },
      {
        item: "Zitronensäure (optional)",
        amount: 0.5,
        unit: "tl",
        note: "für sauren Geschmack"
      }
    ],
    equipment: [
      "Kleiner Topf",
      "Schneebesen",
      "Silikon-Gummy-Form (20 Fächer)",
      "Pipette oder Spritze",
      "Kühlschrank",
      "Küchenthermometer"
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Saft vorbereiten",
        description: "Erwärme 60ml des Fruchtsafts im Topf auf ca. 40°C. Nicht kochen!",
        timer: {
          duration: 3,
          unit: "minutes",
          label: "Saft erwärmen",
          alert: "Saft ist warm genug!"
        },
        temperature: 40,
        tips: "Zu heißer Saft zerstört die Gelatine!"
      },
      {
        stepNumber: 2,
        title: "Gelatine einrühren",
        description: "Streue die Gelatine langsam in den warmen Saft während du ständig rührst. 5 Minuten quellen lassen.",
        timer: {
          duration: 5,
          unit: "minutes",
          label: "Gelatine quillt",
          alert: "Gelatine ist bereit!"
        },
        temperature: null,
        tips: "Keine Klumpen! Langsam einstreuen."
      },
      {
        stepNumber: 3,
        title: "Mischung erwärmen",
        description: "Erhitze die Mischung bei sehr kleiner Hitze, bis sich die Gelatine vollständig aufgelöst hat. Max. 60°C!",
        timer: {
          duration: 5,
          unit: "minutes",
          label: "Gelatine löst sich",
          alert: "Mischung ist klar!"
        },
        temperature: 60,
        tips: "NIEMALS kochen lassen - Gelatine verliert Wirkung!"
      },
      {
        stepNumber: 4,
        title: "Restliche Zutaten hinzufügen",
        description: "Nimm den Topf vom Herd. Rühre das Cannabis-Öl, den restlichen Saft (60ml), Honig und Zitronensäure ein.",
        timer: null,
        temperature: null,
        tips: "Gründlich mischen für gleichmäßige THC-Verteilung!"
      },
      {
        stepNumber: 5,
        title: "In Formen füllen",
        description: "Fülle die Mischung mit der Pipette vorsichtig in die Gummy-Formen. Arbeite zügig, bevor die Mischung fest wird.",
        timer: {
          duration: 10,
          unit: "minutes",
          label: "Gummies festigen sich",
          alert: "Zeit für den Kühlschrank!"
        },
        temperature: null,
        tips: "Luftblasen mit einem Zahnstocher entfernen!"
      },
      {
        stepNumber: 6,
        title: "Kühlen & Aushärten",
        description: "Stelle die Formen für mindestens 2 Stunden in den Kühlschrank, bis die Gummies vollständig fest sind.",
        timer: {
          duration: 120,
          unit: "minutes",
          label: "Gummies härten aus",
          alert: "Gummies sind fertig!"
        },
        temperature: 4,
        tips: "Geduld haben - zu frühes Ausformen zerstört die Form!"
      },
      {
        stepNumber: 7,
        title: "Ausformen & Lagern",
        description: "Drücke die Gummies vorsichtig aus der Form. In einem luftdichten Behälter mit Backpapier zwischen den Schichten lagern.",
        timer: null,
        temperature: null,
        tips: "Mit etwas Speisestärke bestäuben verhindert Kleben!"
      }
    ],
    dosageCalculation: {
      formula: "Gesamt-THC im MCT-Öl / 20 Gummies",
      example: "15ml Öl mit 300mg THC = 15mg pro Gummy",
      precision: "Sehr präzise durch gleichmäßige Verteilung"
    },
    storage: {
      fridge: "2-3 Wochen luftdicht",
      freezer: "bis zu 3 Monate",
      note: "Bei Raumtemperatur werden sie weich!"
    },
    troubleshooting: [
      "Zu weich? Mehr Gelatine verwenden",
      "Zu hart? Weniger Gelatine oder mehr Saft",
      "Klumpen? Mischung durch ein Sieb gießen",
      "THC nicht gleichmäßig? Gründlicher mischen!"
    ],
    veganAlternative: {
      replace: "Gelatine mit Agar-Agar",
      amount: "8-10g Agar-Agar",
      note: "Agar-Agar muss kurz aufkochen (1-2 Min) um zu aktivieren"
    }
  },
  {
    id: "recipe_004",
    name: "THC Aglio e Olio",
    difficulty: "medium",
    prepTime: 10,
    cookTime: 15,
    totalTime: 25,
    servings: 2,
    category: "savory",
    tags: ["pasta", "herzhaft", "italienisch", "schnell"],
    baseOilAmountMl: 60,
    ingredients: [
      {
        item: "Spaghetti oder Linguine",
        amount: 200,
        unit: "g",
        note: "hochwertige Hartweizennudeln"
      },
      {
        item: "Cannabis-Olivenöl",
        amount: 60,
        unit: "ml",
        note: "infundiert, kaltgepresst",
        isInfusedOil: true
      },
      {
        item: "Knoblauch",
        amount: 4,
        unit: "zehen",
        note: "dünn gescheibelt"
      },
      {
        item: "Chiliflocken",
        amount: 1,
        unit: "tl",
        note: "nach Schärfevorliebe"
      },
      {
        item: "Frische Petersilie",
        amount: 1,
        unit: "bund",
        note: "fein gehackt"
      },
      {
        item: "Parmesan (optional)",
        amount: 30,
        unit: "g",
        note: "frisch gerieben"
      }
    ],
    equipment: [
      "Großer Topf für Nudeln",
      "Große Pfanne",
      "Zange",
      "Kochlöffel"
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Nudelwasser vorbereiten",
        description: "Bringe einen großen Topf mit reichlich Wasser zum Kochen. Salze das Wasser großzügig.",
        timer: {
          duration: 10,
          unit: "minutes",
          label: "Wasser kocht",
          alert: "Wasser bereit für Nudeln!"
        },
        temperature: 100,
        tips: "Viel Wasser = bessere Nudeln!"
      },
      {
        stepNumber: 2,
        title: "Nudeln kochen",
        description: "Koche die Nudeln al dente (ca. 1-2 Minuten weniger als auf der Packung angegeben).",
        timer: {
          duration: 10,
          unit: "minutes",
          label: "Nudeln kochen",
          alert: "Nudeln sind fast fertig!"
        },
        temperature: 100,
        tips: "HEBE 120ml Nudelwasser auf - wichtig für die Sauce!"
      },
      {
        stepNumber: 3,
        title: "Knoblauch im Cannabis-Öl anbraten",
        description: "Erhitze das Cannabis-Olivenöl in der Pfanne bei mittlerer Hitze. Füge den Knoblauch und Chiliflocken hinzu.",
        timer: {
          duration: 3,
          unit: "minutes",
          label: "Knoblauch brät",
          alert: "Knoblauch ist goldbraun!"
        },
        temperature: 120,
        tips: "NICHT zu heiß - Knoblauch wird sonst bitter! Max. 130°C!"
      },
      {
        stepNumber: 4,
        title: "Nudeln zur Sauce geben",
        description: "Gib die abgegossenen Nudeln direkt in die Pfanne mit dem Knoblauchöl. Füge 60ml vom Nudelwasser hinzu.",
        timer: null,
        temperature: null,
        tips: "Das Nudelwasser enthält Stärke - macht die Sauce cremig!"
      },
      {
        stepNumber: 5,
        title: "Vermengen & Emulgieren",
        description: "Rühre die Nudeln kräftig im Öl, bis sich eine cremige Sauce bildet.",
        timer: {
          duration: 2,
          unit: "minutes",
          label: "Sauce emulgiert",
          alert: "Pasta ist fertig!"
        },
        temperature: null,
        tips: "Kräftig rühren für die perfekte Bindung!"
      },
      {
        stepNumber: 6,
        title: "Anrichten",
        description: "Verteile die Pasta auf 2 Teller. Bestreue mit frischer Petersilie und geriebenem Parmesan. Sofort servieren!",
        timer: null,
        temperature: null,
        tips: "Frische Petersilie gibt den letzten Schliff!"
      }
    ],
    dosageCalculation: {
      formula: "Gesamt-THC im Olivenöl / 2 Portionen",
      example: "60ml Öl mit 120mg THC = 60mg pro Portion",
      warning: "Hohe Dosis! Für Anfänger Öl halbieren!"
    }
  },
  {
    id: "recipe_005",
    name: "Geschmacksneutrales MCT-Öl",
    difficulty: "medium",
    prepTime: 15,
    cookTime: 120,
    totalTime: 135,
    servings: 200,
    category: "base",
    tags: ["mct", "basis", "tropfen", "getraenke", "gummies"],
    baseOilAmountMl: 250,
    ingredients: [
      { item: "Cannabis-Blüten", amount: 5, unit: "g", note: "decarboxyliert" },
      { item: "MCT-Kokosöl", amount: 250, unit: "ml", note: "100% rein" }
    ],
    equipment: ["Backofen", "Glaskonserve mit Bügel", "Wasserbad / Slow Cooker", "Sieb / Kaffeefilter"],
    steps: [
      {
        stepNumber: 1,
        title: "Decarboxylierung im Ofen",
        description: "Blüten zerkleinern und bei 110°C für 40 Minuten im Ofen aktivieren.",
        timer: { duration: 40, unit: "minutes", label: "Decarb", alert: "Blüten sind aktiviert!" },
        temperature: 110
      },
      {
        stepNumber: 2,
        title: "Wasserbad Infusion",
        description: "MCT-Öl und Blüten im Glas mischen. Im Wasserbad bei 80°C für 2 Stunden ziehen lassen.",
        timer: { duration: 120, unit: "minutes", label: "Infusion köchelt", alert: "MCT-Öl Infusion fertig!" },
        temperature: 80
      },
      {
        stepNumber: 3,
        title: "Abseihen & Pipettenflasche füllen",
        description: "Durch feines Tuch filtern und in dunkle Pipettenflaschen abfüllen.",
        timer: null,
        temperature: null
      }
    ]
  },
  {
    id: "recipe_006",
    name: "No-Bake Schoko-Cannabis-Balls",
    difficulty: "easy",
    prepTime: 15,
    cookTime: 0,
    totalTime: 15,
    servings: 10,
    category: "sweet",
    tags: ["no-bake", "datteln", "gesund", "schnell"],
    baseOilAmountMl: 20,
    ingredients: [
      { item: "Soft-Datteln (entsteint)", amount: 150, unit: "g" },
      { item: "Gemahlene Mandeln", amount: 50, unit: "g" },
      { item: "Backkakao", amount: 2, unit: "el" },
      { item: "Cannabis-MCT-Öl oder Butter", amount: 20, unit: "ml", isInfusedOil: true },
      { item: "Kokosraspeln (zum Wälzen)", amount: 30, unit: "g" }
    ],
    equipment: ["Küchenmaschine / Pürierstab", "Schüssel"],
    steps: [
      {
        stepNumber: 1,
        title: "Zutaten pürieren",
        description: "Datteln, Mandeln, Kakao und das infundierte ÖL in den Mixer geben und zu einer homogenen Masse verarbeiten.",
        timer: { duration: 3, unit: "minutes", label: "Mixen", alert: "Masse bereit!" }
      },
      {
        stepNumber: 2,
        title: "Bälle formen & wälzen",
        description: "Masse in 10 gleich große Kugeln rollen und in Kokosraspeln wälzen.",
        timer: null
      },
      {
        stepNumber: 3,
        title: "Kühlen",
        description: "Für 30 Minuten im Kühlschrank fest werden lassen.",
        timer: { duration: 30, unit: "minutes", label: "Kühlen", alert: "Dattel-Balls verzehrfertig!" }
      }
    ]
  },
  {
    id: "recipe_007",
    name: "Cremiger THC-Hummus",
    difficulty: "easy",
    prepTime: 15,
    cookTime: 0,
    totalTime: 15,
    servings: 4,
    category: "savory",
    tags: ["hummus", "herzhaft", "vegan", "dip"],
    baseOilAmountMl: 30,
    ingredients: [
      { item: "Kichererbsen (Gegart)", amount: 400, unit: "g", note: "abgespült" },
      { item: "Tahin (Sesammus)", amount: 2, unit: "el" },
      { item: "Zitronensaft", amount: 2, unit: "el" },
      { item: "Cannabis-Olivenöl", amount: 30, unit: "ml", isInfusedOil: true },
      { item: "Knoblauch zehe", amount: 1, unit: "Stk" },
      { item: "Kreuzkümmel & Salz", amount: 1, unit: "tl" }
    ],
    equipment: ["Standmixer", "Servierschale"],
    steps: [
      {
        stepNumber: 1,
        title: "Pürieren",
        description: "Alle Zutaten im Standmixer samt Cannabis-Olivenöl sehr cremig aufschlagen.",
        timer: { duration: 5, unit: "minutes", label: "Cremig mixen", alert: "Hummus ist cremig!" }
      },
      {
        stepNumber: 2,
        title: "Anrichten & Garnieren",
        description: "Mit etwas frischem Paprikapulver und Petersilie servieren.",
        timer: null
      }
    ]
  },
  {
    id: "recipe_008",
    name: "Zitronen-Mohn Space Cake",
    difficulty: "medium",
    prepTime: 20,
    cookTime: 45,
    totalTime: 65,
    servings: 10,
    category: "sweet",
    tags: ["kuchen", "backen", "zitronig", "party"],
    baseOilAmountMl: 100,
    ingredients: [
      { item: "Weizenmehl", amount: 200, unit: "g" },
      { item: "Zucker", amount: 120, unit: "g" },
      { item: "Cannabutter (geschmolzen)", amount: 100, unit: "g", isInfusedOil: true },
      { item: "Eier", amount: 2, unit: "Stk" },
      { item: "Bio-Zitrone (Abrieb & Saft)", amount: 1, unit: "Stk" },
      { item: "Dampfmohn", amount: 2, unit: "el" },
      { item: "Backpulver", amount: 1, unit: "tl" }
    ],
    equipment: ["Kastenform", "Handrührgerät", "Backofen"],
    steps: [
      {
        stepNumber: 1,
        title: "Teig anrühren",
        description: "Eier und Zucker schaumig schlagen. Cannabutter (lauwarm) unterrühren. Mehl, Mohn, Zitrone und Backpulver heben.",
        timer: null
      },
      {
        stepNumber: 2,
        title: "Backen bei 160°C",
        description: "In die Kastenform füllen und bei max. 160°C Umluft backen. (Niemals zu heiß backen!)",
        timer: { duration: 45, unit: "minutes", label: "Kuchen backt", alert: "Zitronen Space Cake ist fertig!" },
        temperature: 160
      }
    ]
  },
  {
    id: "recipe_009",
    name: "Klassische Space Cookies",
    difficulty: "medium",
    prepTime: 20,
    cookTime: 12,
    totalTime: 32,
    servings: 12,
    category: "sweet",
    tags: ["cookies", "schoko", "klassiker", "knusprig"],
    baseOilAmountMl: 80,
    ingredients: [
      { item: "Weizenmehl", amount: 180, unit: "g" },
      { item: "Cannabutter", amount: 80, unit: "g", isInfusedOil: true },
      { item: "Brauner Zucker", amount: 100, unit: "g" },
      { item: "Schoko-Tröpfchen", amount: 100, unit: "g" },
      { item: "Ei", amount: 1, unit: "Stk" },
      { item: "Prise Natron & Salz", amount: 1, unit: "prise" }
    ],
    equipment: ["Backblech", "Backpapier", "Schüssel"],
    steps: [
      {
        stepNumber: 1,
        title: "Cookie-Teig zubereiten",
        description: "Butter und braunen Zucker cremig rühren. Ei einarbeiten. Trockene Zutaten & Schokostücke unterheben.",
        timer: null
      },
      {
        stepNumber: 2,
        title: "Backen bei 150°C",
        description: "12 Häufchen formen. Bei 150°C Umluft goldbraun backen.",
        timer: { duration: 12, unit: "minutes", label: "Cookies im Ofen", alert: "Space Cookies fertig!" },
        temperature: 150
      }
    ]
  },
  {
    id: "recipe_010",
    name: "Cannabis Bone Broth / Brühe",
    difficulty: "hard",
    prepTime: 20,
    cookTime: 240,
    totalTime: 260,
    servings: 4,
    category: "savory",
    tags: ["suppe", "bruehe", "herzhaft", "gesund", "profi"],
    baseOilAmountMl: 40,
    ingredients: [
      { item: "Rinder- oder Gemüsegrundbrühe", amount: 1000, unit: "ml" },
      { item: "Cannabis-Olivenöl oder Butter", amount: 40, unit: "ml", isInfusedOil: true },
      { item: "Ingwer & Suppengrün", amount: 150, unit: "g" },
      { item: "Sojasauce", amount: 2, unit: "el" }
    ],
    equipment: ["Großer Suppentopf", "Sieb"],
    steps: [
      {
        stepNumber: 1,
        title: "Köcheln",
        description: "Brühe mit Suppengrün und infundiertem Öl auf kleinster Stufe simmern lassen, damit sich Fette verbinden.",
        timer: { duration: 240, unit: "minutes", label: "Brühe simmert", alert: "Cannabis-Brühe vollendet!" },
        temperature: 85
      }
    ]
  }
];

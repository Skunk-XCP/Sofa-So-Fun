import { randomInt } from "node:crypto";
import {
  marketLanguage,
  type QuizMarket,
  type QuizLocale,
} from "@sofa/shared/quiz";

export type Question = {
  audience: "international" | QuizMarket | null;
  review: "approved" | "pending";
  id: string;
  theme: "geo" | "cinema" | "chimie";
  source: string;
  localized: Record<
    QuizLocale,
    {
      prompt: string;
      options: [string, string] | [string, string, string, string];
    }
  >;
  correct: number;
};

// Wikidata structured facts (CC0), original prompts. P36, P57 and P246.
export const bank: readonly Question[] = [
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1490",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1490",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Tokyo ?",
        options: ["Costa Rica", "Japon", "Thaïlande", "Biélorussie"],
      },
      en: {
        prompt: "Which country has Tokyo as its capital?",
        options: ["Costa Rica", "Japan", "Thailand", "Belarus"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q61448040",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q61448040",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « Parasite » ?",
        options: [
          "Steve McQueen",
          "Victor Fleming",
          "Bong Joon-ho",
          "Hugh Hudson",
        ],
      },
      en: {
        prompt: "Who directed the film “Parasite”?",
        options: [
          "Steve McQueen",
          "Victor Fleming",
          "Bong Joon-ho",
          "Hugh Hudson",
        ],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Fe",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q677",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Fe ?",
        options: ["tantale", "fer", "moscovium", "hassium"],
      },
      en: {
        prompt: "Which chemical element has the symbol Fe?",
        options: ["tantalum", "iron", "moscovium", "hassium"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1930",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1930",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Ottawa ?",
        options: ["Arménie", "Canada", "Algérie", "Corée du Nord"],
      },
      en: {
        prompt: "Which country has Ottawa as its capital?",
        options: ["Armenia", "Canada", "Algeria", "North Korea"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q220",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q220",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Rome ?",
        options: ["Maurice", "Équateur", "Italie", "Slovénie"],
      },
      en: {
        prompt: "Which country has Rome as its capital?",
        options: ["Mauritius", "Ecuador", "Italy", "Slovenia"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q2807",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q2807",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Madrid ?",
        options: ["Bhoutan", "Seychelles", "Japon", "Espagne"],
      },
      en: {
        prompt: "Which country has Madrid as its capital?",
        options: ["Bhutan", "Seychelles", "Japan", "Spain"],
      },
    },
    correct: 3,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q597",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q597",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Lisbonne ?",
        options: [
          "Portugal",
          "Seychelles",
          "Papouasie-Nouvelle-Guinée",
          "Belize",
        ],
      },
      en: {
        prompt: "Which country has Lisbon as its capital?",
        options: ["Portugal", "Seychelles", "Papua New Guinea", "Belize"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q64",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q64",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Berlin ?",
        options: [
          "États fédérés de Micronésie",
          "Samoa",
          "Allemagne",
          "Bosnie-Herzégovine",
        ],
      },
      en: {
        prompt: "Which country has Berlin as its capital?",
        options: [
          "Federated States of Micronesia",
          "Samoa",
          "Germany",
          "Bosnia and Herzegovina",
        ],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1524",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1524",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Athènes ?",
        options: [
          "Timor oriental",
          "Grèce",
          "Maroc",
          "République centrafricaine",
        ],
      },
      en: {
        prompt: "Which country has Athens as its capital?",
        options: [
          "Timor-Leste",
          "Greece",
          "Morocco",
          "Central African Republic",
        ],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q84",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q84",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Londres ?",
        options: ["Bahamas", "Royaume-Uni", "Colombie", "Suède"],
      },
      en: {
        prompt: "Which country has London as its capital?",
        options: ["The Bahamas", "United Kingdom", "Colombia", "Sweden"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q3640",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q3640",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Ankara ?",
        options: ["Chili", "Mauritanie", "Turquie", "Haïti"],
      },
      en: {
        prompt: "Which country has Ankara as its capital?",
        options: ["Chile", "Mauritania", "Turkey", "Haiti"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1754",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1754",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Stockholm ?",
        options: ["Suède", "Algérie", "Croatie", "Indonésie"],
      },
      en: {
        prompt: "Which country has Stockholm as its capital?",
        options: ["Sweden", "Algeria", "Croatia", "Indonesia"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q3114",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q3114",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Canberra ?",
        options: ["Mali", "Australie", "Slovénie", "Afghanistan"],
      },
      en: {
        prompt: "Which country has Canberra as its capital?",
        options: ["Mali", "Australia", "Slovenia", "Afghanistan"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1486",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1486",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Buenos Aires ?",
        options: [
          "Saint-Vincent-et-les-Grenadines",
          "Belgique",
          "Argentine",
          "Croatie",
        ],
      },
      en: {
        prompt: "Which country has Buenos Aires as its capital?",
        options: [
          "Saint Vincent and the Grenadines",
          "Belgium",
          "Argentina",
          "Croatia",
        ],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q3551",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q3551",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Rabat ?",
        options: ["Ouganda", "Serbie", "Libye", "Maroc"],
      },
      en: {
        prompt: "Which country has Rabat as its capital?",
        options: ["Uganda", "Serbia", "Libya", "Morocco"],
      },
    },
    correct: 3,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q2868",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q2868",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Lima ?",
        options: ["Serbie", "Algérie", "Côte d'Ivoire", "Pérou"],
      },
      en: {
        prompt: "Which country has Lima as its capital?",
        options: ["Serbia", "Algeria", "Ivory Coast", "Peru"],
      },
    },
    correct: 3,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1761",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1761",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Dublin ?",
        options: ["Éthiopie", "Canada", "Irlande", "Suisse"],
      },
      en: {
        prompt: "Which country has Dublin as its capital?",
        options: ["Ethiopia", "Canada", "Ireland", "Switzerland"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1757",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1757",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Helsinki ?",
        options: ["Rwanda", "Finlande", "Tuvalu", "Haïti"],
      },
      en: {
        prompt: "Which country has Helsinki as its capital?",
        options: ["Rwanda", "Finland", "Tuvalu", "Haiti"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q3870",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q3870",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Nairobi ?",
        options: ["Kenya", "Canada", "Seychelles", "Koweït"],
      },
      en: {
        prompt: "Which country has Nairobi as its capital?",
        options: ["Kenya", "Canada", "Seychelles", "Kuwait"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1861",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1861",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Bangkok ?",
        options: [
          "Maroc",
          "Thaïlande",
          "Syrie",
          "République démocratique du Congo",
        ],
      },
      en: {
        prompt: "Which country has Bangkok as its capital?",
        options: [
          "Morocco",
          "Thailand",
          "Syria",
          "Democratic Republic of the Congo",
        ],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q270",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q270",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Varsovie ?",
        options: ["Pologne", "Tanzanie", "Émirats arabes unis", "Kosovo"],
      },
      en: {
        prompt: "Which country has Warsaw as its capital?",
        options: ["Poland", "Tanzania", "United Arab Emirates", "Kosovo"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q8684",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q8684",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Séoul ?",
        options: ["Ghana", "Norvège", "Corée du Sud", "Lituanie"],
      },
      en: {
        prompt: "Which country has Seoul as its capital?",
        options: ["Ghana", "Norway", "South Korea", "Lithuania"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1764",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1764",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Reykjavik ?",
        options: ["Islande", "Antigua-et-Barbuda", "Qatar", "Samoa"],
      },
      en: {
        prompt: "Which country has Reykjavík as its capital?",
        options: ["Iceland", "Antigua and Barbuda", "Qatar", "Samoa"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q1748",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q1748",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Copenhague ?",
        options: [
          "Gambie",
          "Barbade",
          "Arabie saoudite",
          "royaume de Danemark",
        ],
      },
      en: {
        prompt: "Which country has Copenhagen as its capital?",
        options: [
          "The Gambia",
          "Barbados",
          "Saudi Arabia",
          "Kingdom of Denmark",
        ],
      },
    },
    correct: 3,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-geo-Q23661",
    theme: "geo",
    source: "http://www.wikidata.org/entity/Q23661",
    localized: {
      fr: {
        prompt: "Quel pays a pour capitale Wellington ?",
        options: ["Vanuatu", "Nouvelle-Zélande", "Tuvalu", "Liberia"],
      },
      en: {
        prompt: "Which country has Wellington as its capital?",
        options: ["Vanuatu", "New Zealand", "Tuvalu", "Liberia"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Au",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q897",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Au ?",
        options: ["tellure", "radium", "or", "rutherfordium"],
      },
      en: {
        prompt: "Which chemical element has the symbol Au?",
        options: ["tellurium", "radium", "gold", "rutherfordium"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Ag",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q1090",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Ag ?",
        options: ["actinium", "brome", "argent", "antimoine"],
      },
      en: {
        prompt: "Which chemical element has the symbol Ag?",
        options: ["actinium", "bromine", "silver", "antimony"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-O",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q629",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole O ?",
        options: ["vanadium", "oxygène", "iode", "hassium"],
      },
      en: {
        prompt: "Which chemical element has the symbol O?",
        options: ["vanadium", "oxygen", "iodine", "hassium"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-N",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q627",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole N ?",
        options: ["calcium", "flérovium", "azote", "plutonium"],
      },
      en: {
        prompt: "Which chemical element has the symbol N?",
        options: ["calcium", "flerovium", "nitrogen", "plutonium"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-H",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q556",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole H ?",
        options: ["hydrogène", "iode", "antimoine", "potassium"],
      },
      en: {
        prompt: "Which chemical element has the symbol H?",
        options: ["hydrogen", "iodine", "antimony", "potassium"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-C",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q623",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole C ?",
        options: ["carbone", "europium", "thallium", "meitnérium"],
      },
      en: {
        prompt: "Which chemical element has the symbol C?",
        options: ["carbon", "europium", "thallium", "meitnerium"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-He",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q560",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole He ?",
        options: ["silicium", "hélium", "azote", "oganesson"],
      },
      en: {
        prompt: "Which chemical element has the symbol He?",
        options: ["silicon", "helium", "nitrogen", "oganesson"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Cu",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q753",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Cu ?",
        options: ["chlore", "copernicium", "cuivre", "praséodyme"],
      },
      en: {
        prompt: "Which chemical element has the symbol Cu?",
        options: ["chlorine", "copernicium", "copper", "praseodymium"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Ca",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q706",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Ca ?",
        options: ["praséodyme", "chrome", "palladium", "calcium"],
      },
      en: {
        prompt: "Which chemical element has the symbol Ca?",
        options: ["praseodymium", "chromium", "palladium", "calcium"],
      },
    },
    correct: 3,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Na",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q658",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Na ?",
        options: ["sodium", "cadmium", "mercure", "brome"],
      },
      en: {
        prompt: "Which chemical element has the symbol Na?",
        options: ["sodium", "cadmium", "mercury", "bromine"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-K",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q703",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole K ?",
        options: ["ruthénium", "béryllium", "potassium", "magnésium"],
      },
      en: {
        prompt: "Which chemical element has the symbol K?",
        options: ["ruthenium", "beryllium", "potassium", "magnesium"],
      },
    },
    correct: 2,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Zn",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q758",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Zn ?",
        options: ["zinc", "néon", "osmium", "europium"],
      },
      en: {
        prompt: "Which chemical element has the symbol Zn?",
        options: ["zinc", "neon", "osmium", "europium"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Pb",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q708",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Pb ?",
        options: ["neptunium", "oxygène", "nihonium", "plomb"],
      },
      en: {
        prompt: "Which chemical element has the symbol Pb?",
        options: ["neptunium", "oxygen", "nihonium", "lead"],
      },
    },
    correct: 3,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Cl",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q688",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Cl ?",
        options: ["iridium", "chlore", "aluminium", "dubnium"],
      },
      en: {
        prompt: "Which chemical element has the symbol Cl?",
        options: ["iridium", "chlorine", "aluminium", "dubnium"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Mg",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q660",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Mg ?",
        options: ["magnésium", "tantale", "cobalt", "soufre"],
      },
      en: {
        prompt: "Which chemical element has the symbol Mg?",
        options: ["magnesium", "tantalum", "cobalt", "sulfur"],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-chimie-Al",
    theme: "chimie",
    source: "http://www.wikidata.org/entity/Q663",
    localized: {
      fr: {
        prompt: "Quel élément chimique a pour symbole Al ?",
        options: ["strontium", "aluminium", "chlore", "zirconium"],
      },
      en: {
        prompt: "Which chemical element has the symbol Al?",
        options: ["strontium", "aluminium", "chlorine", "zirconium"],
      },
    },
    correct: 1,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q132689",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q132689",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « Casablanca » ?",
        options: [
          "Michael Curtiz",
          "Charles Walters",
          "Barry Levinson",
          "Robert Benton",
        ],
      },
      en: {
        prompt: "Who directed the film “Casablanca”?",
        options: [
          "Michael Curtiz",
          "Charles Walters",
          "Barry Levinson",
          "Robert Benton",
        ],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q483941",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q483941",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « La Liste de Schindler » ?",
        options: [
          "Steven Spielberg",
          "George Roy Hill",
          "Peter Jackson",
          "James L. Brooks",
        ],
      },
      en: {
        prompt: "Who directed the film “Schindler's List”?",
        options: [
          "Steven Spielberg",
          "George Roy Hill",
          "Peter Jackson",
          "James L. Brooks",
        ],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q60072",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q60072",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « La Mélodie du bonheur » ?",
        options: [
          "Robert Wise",
          "Woody Allen",
          "Michael Cimino",
          "Peter Jackson",
        ],
      },
      en: {
        prompt: "Who directed the film “The Sound of Music”?",
        options: [
          "Robert Wise",
          "Woody Allen",
          "Michael Cimino",
          "Peter Jackson",
        ],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q188718",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q188718",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « Le Pont de la rivière Kwaï » ?",
        options: [
          "David Lean",
          "Michel Hazanavicius",
          "Leo McCarey",
          "Dan Kwan",
        ],
      },
      en: {
        prompt: "Who directed the film “The Bridge on the River Kwai”?",
        options: [
          "David Lean",
          "Michel Hazanavicius",
          "Leo McCarey",
          "Dan Kwan",
        ],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q212775",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q212775",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « Le Dernier Empereur » ?",
        options: [
          "Billy Wilder",
          "Chloé Zhao",
          "George Roy Hill",
          "Bernardo Bertolucci",
        ],
      },
      en: {
        prompt: "Who directed the film “The Last Emperor”?",
        options: [
          "Billy Wilder",
          "Chloé Zhao",
          "George Roy Hill",
          "Bernardo Bertolucci",
        ],
      },
    },
    correct: 3,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q201215",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q201215",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « My Fair Lady » ?",
        options: [
          "George Cukor",
          "Martin Scorsese",
          "George Roy Hill",
          "Laurence Olivier",
        ],
      },
      en: {
        prompt: "Who directed the film “My Fair Lady”?",
        options: [
          "George Cukor",
          "Martin Scorsese",
          "George Roy Hill",
          "Laurence Olivier",
        ],
      },
    },
    correct: 0,
  },
  {
    audience: "international",
    review: "approved",
    id: "wd-cinema-Q747570",
    theme: "cinema",
    source: "http://www.wikidata.org/entity/Q747570",
    localized: {
      fr: {
        prompt: "Qui a réalisé le film « Un Américain à Paris » ?",
        options: [
          "Vincente Minnelli",
          "Robert Zemeckis",
          "Ethan Coen",
          "Harry d'Abbadie d'Arrast",
        ],
      },
      en: {
        prompt: "Who directed the film “An American in Paris”?",
        options: [
          "Vincente Minnelli",
          "Robert Zemeckis",
          "Ethan Coen",
          "Harry d'Abbadie d'Arrast",
        ],
      },
    },
    correct: 0,
  },
  {
    id: "ssf-vf-Si",
    theme: "chimie",
    source: "https://pubchem.ncbi.nlm.nih.gov/periodic-table/",
    review: "approved",
    audience: "international",
    localized: {
      fr: {
        prompt: "Si est le symbole chimique du silicium.",
        options: ["Vrai", "Faux"],
      },
      en: {
        prompt: "Si is the chemical symbol for silicon.",
        options: ["True", "False"],
      },
    },
    correct: 0,
  },
  {
    id: "ssf-vf-Hg",
    theme: "chimie",
    source: "https://pubchem.ncbi.nlm.nih.gov/periodic-table/",
    review: "approved",
    audience: "international",
    localized: {
      fr: {
        prompt: "Hg est le symbole chimique de l’argent.",
        options: ["Vrai", "Faux"],
      },
      en: {
        prompt: "Hg is the chemical symbol for silver.",
        options: ["True", "False"],
      },
    },
    correct: 1,
  },
  {
    id: "ssf-vf-BR",
    theme: "geo",
    source: "https://github.com/mledoze/countries",
    review: "approved",
    audience: "international",
    localized: {
      fr: {
        prompt: "Rio de Janeiro est la capitale du Brésil.",
        options: ["Vrai", "Faux"],
      },
      en: {
        prompt: "Rio de Janeiro is the capital of Brazil.",
        options: ["True", "False"],
      },
    },
    correct: 1,
  },
  {
    id: "ssf-vf-IN",
    theme: "geo",
    source: "https://github.com/mledoze/countries",
    review: "approved",
    audience: "international",
    localized: {
      fr: {
        prompt: "New Delhi est la capitale de l’Inde.",
        options: ["Vrai", "Faux"],
      },
      en: {
        prompt: "New Delhi is the capital of India.",
        options: ["True", "False"],
      },
    },
    correct: 0,
  },
];
export function drawQuestions(
  locale: QuizLocale,
  market?: QuizMarket,
  draw: (limit: number) => number = randomInt,
  source: readonly Question[] = bank,
) {
  const pool = source.filter(
    (q) =>
      q.review === "approved" &&
      q.localized[locale] &&
      (q.audience === "international" ||
        (market !== undefined &&
          q.audience === market &&
          marketLanguage[market] === locale)),
  );
  if (pool.length < 4) throw new Error("Insufficient eligible quiz questions");
  const themes = new Set<Question["theme"]>();
  const result: Question[] = [];
  while (result.length < 4) {
    const fresh = pool.filter((q) => !themes.has(q.theme));
    const candidates = fresh.length ? fresh : pool;
    const question = candidates[draw(candidates.length)];
    result.push(question);
    themes.add(question.theme);
    pool.splice(pool.indexOf(question), 1);
  }
  return result;
}

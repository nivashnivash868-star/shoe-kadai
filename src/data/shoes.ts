export type ShoeCut = "boot" | "high" | "low";

export type ShoePattern = "solid" | "collar" | "strap" | "stripes" | "brogue" | "split";

export interface ShoeColors {
  main: string;
  dark: string;
  plate: string;
  headline: string;
  sun: string;
  room: string;
  sole: string;
  collar: string;
  lace: string;
}

export interface ShoeSpec {
  id: string;
  name: string;
  cut: ShoeCut;
  price: number;
  priceFormatted: string;
  headline: [string, string];
  line: string;
  pattern: ShoePattern;
  colors: ShoeColors;
}

export const SHOES: ShoeSpec[] = [
  {
    id: "cardinal",
    name: "Cardinal",
    cut: "boot",
    price: 15999,
    priceFormatted: "₹15,999",
    headline: ["Red", "digs in."],
    line: "Red leather, padded collar, clean white sole.",
    pattern: "collar",
    colors: {
      main: "#cc2b2b",
      dark: "#7a1414",
      plate: "#e63232",
      headline: "#ff4747",
      sun: "#ff1d74",
      room: "#1f050d",
      sole: "#eae8e1",
      collar: "#1e1e20",
      lace: "#d8cfc7",
    },
  },
  {
    id: "jackdaw",
    name: "Jackdaw",
    cut: "high",
    price: 12999,
    priceFormatted: "₹12,999",
    headline: ["Held by", "one strap."],
    line: "Navy high-top held by one big strap.",
    pattern: "strap",
    colors: {
      main: "#2d436e",
      dark: "#18243d",
      plate: "#4f6ca3",
      headline: "#4997ff",
      sun: "#367cff",
      room: "#070e1c",
      sole: "#f0eee9",
      collar: "#243559",
      lace: "#395282",
    },
  },
  {
    id: "flamingo",
    name: "Flamingo",
    cut: "high",
    price: 8999,
    priceFormatted: "₹8,999",
    headline: ["Pink", "stands tall."],
    line: "Blush suede high-top on a chalk sole.",
    pattern: "collar",
    colors: {
      main: "#f29ab4",
      dark: "#9e4963",
      plate: "#e37b9a",
      headline: "#ff8fb1",
      sun: "#ff5c93",
      room: "#1c0710",
      sole: "#f4f1ea",
      collar: "#f7bfd0",
      lace: "#ffffff",
    },
  },
  {
    id: "oriole",
    name: "Oriole",
    cut: "high",
    price: 13999,
    priceFormatted: "₹13,999",
    headline: ["Stripes", "bite back."],
    line: "Burnt orange & black tiger-striped court shoe.",
    pattern: "stripes",
    colors: {
      main: "#f26a1b",
      dark: "#853103",
      plate: "#eb6c1e",
      headline: "#ff7c2b",
      sun: "#ff5500",
      room: "#1a0a02",
      sole: "#eceae4",
      collar: "#18181a",
      lace: "#18181a",
    },
  },
  {
    id: "rook",
    name: "Rook",
    cut: "boot",
    price: 17999,
    priceFormatted: "₹17,999",
    headline: ["Built for", "wet stone."],
    line: "Charcoal waxed boot with a thick lug sole.",
    pattern: "collar",
    colors: {
      main: "#3a3d38",
      dark: "#1c1e1b",
      plate: "#c7a354",
      headline: "#d6b467",
      sun: "#e0b048",
      room: "#12110b",
      sole: "#d9cdb4",
      collar: "#222421",
      lace: "#8c7143",
    },
  },
  {
    id: "wren",
    name: "Wren",
    cut: "low",
    price: 12999,
    priceFormatted: "₹12,999",
    headline: ["Light on", "the gravel."],
    line: "Olive brogue low-top with russet laces.",
    pattern: "brogue",
    colors: {
      main: "#9e987b",
      dark: "#59543f",
      plate: "#aba487",
      headline: "#c9c19f",
      sun: "#c2b370",
      room: "#14120a",
      sole: "#b85d4d",
      collar: "#827c61",
      lace: "#a84432",
    },
  },
  {
    id: "jay",
    name: "Jay",
    cut: "low",
    price: 7999,
    priceFormatted: "₹7,999",
    headline: ["Sky blue", "every day."],
    line: "Powder-blue canvas low-top, tonal stitch.",
    pattern: "solid",
    colors: {
      main: "#84c7e8",
      dark: "#3b7491",
      plate: "#5eaed6",
      headline: "#75d1ff",
      sun: "#38b6ff",
      room: "#06141c",
      sole: "#f2f4f5",
      collar: "#73b8db",
      lace: "#bfe5f7",
    },
  },
  {
    id: "magpie",
    name: "Magpie",
    cut: "low",
    price: 9499,
    priceFormatted: "₹9,499",
    headline: ["Half night,", "half chalk."],
    line: "Crisp black & white runner with split heel.",
    pattern: "split",
    colors: {
      main: "#222428",
      dark: "#0f1012",
      plate: "#4f5561",
      headline: "#e6eaef",
      sun: "#b3c0d1",
      room: "#0b0d10",
      sole: "#f5f5f3",
      collar: "#f5f5f3",
      lace: "#222428",
    },
  },
  {
    id: "robin",
    name: "Robin",
    cut: "low",
    price: 10499,
    priceFormatted: "₹10,499",
    headline: ["Warm breast,", "quick step."],
    line: "Rust-breasted trainer on a cream wedge.",
    pattern: "split",
    colors: {
      main: "#d65a31",
      dark: "#752b13",
      plate: "#cf6846",
      headline: "#ff794d",
      sun: "#ff6629",
      room: "#1a0904",
      sole: "#f0e8da",
      collar: "#6b594d",
      lace: "#f0e8da",
    },
  },
  {
    id: "kingfisher",
    name: "Kingfisher",
    cut: "low",
    price: 11999,
    priceFormatted: "₹11,999",
    headline: ["Dives", "in teal."],
    line: "Electric teal suede with amber heel tab.",
    pattern: "split",
    colors: {
      main: "#0d9488",
      dark: "#064e48",
      plate: "#14b8a6",
      headline: "#2dd4bf",
      sun: "#00d4be",
      room: "#031715",
      sole: "#f2efe9",
      collar: "#f59e0b",
      lace: "#e2f5f3",
    },
  },
  {
    id: "starling",
    name: "Starling",
    cut: "high",
    price: 14499,
    priceFormatted: "₹14,499",
    headline: ["Oil slick", "at dusk."],
    line: "Iridescent plum high-top with speckled sole.",
    pattern: "collar",
    colors: {
      main: "#6d3b8a",
      dark: "#381a4a",
      plate: "#8b54ab",
      headline: "#c084fc",
      sun: "#a855f7",
      room: "#11061a",
      sole: "#e6e1eb",
      collar: "#1e1b24",
      lace: "#b794d4",
    },
  },
  {
    id: "goldfinch",
    name: "Goldfinch",
    cut: "low",
    price: 9999,
    priceFormatted: "₹9,999",
    headline: ["Yellow", "cuts fog."],
    line: "Saffron canvas with black wingtip stripe.",
    pattern: "stripes",
    colors: {
      main: "#eab308",
      dark: "#856202",
      plate: "#facc15",
      headline: "#fde047",
      sun: "#ffd000",
      room: "#171202",
      sole: "#f4f2eb",
      collar: "#18181b",
      lace: "#18181b",
    },
  },
  {
    id: "kestrel",
    name: "Kestrel",
    cut: "boot",
    price: 16499,
    priceFormatted: "₹16,499",
    headline: ["Hovers", "over mud."],
    line: "Sandstone desert boot with crepe-grip sole.",
    pattern: "collar",
    colors: {
      main: "#c2956e",
      dark: "#6e4c30",
      plate: "#d4a881",
      headline: "#f0bfa1",
      sun: "#e68a5c",
      room: "#170e07",
      sole: "#d6c5a9",
      collar: "#593b25",
      lace: "#8f6240",
    },
  },
];

export const SHOE_SIZES = [6, 7, 8, 9, 10, 11] as const;
export type ShoeSize = (typeof SHOE_SIZES)[number];

export function getShoeById(id: string): ShoeSpec {
  return SHOES.find((s) => s.id === id) ?? SHOES[0];
}

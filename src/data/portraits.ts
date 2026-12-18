export interface PortraitSpec {
  id: string;
  birdName: string;
  shoeId: string;
  frameColor: string;
  bgGradient: [string, string];
  accentColor: string;
  fact: string;
}

export const PORTRAITS: PortraitSpec[] = [
  {
    id: "flamingo",
    birdName: "Flamingo",
    shoeId: "flamingo",
    frameColor: "#c44569",
    bgGradient: ["#f78fb3", "#574b90"],
    accentColor: "#ff9ff3",
    fact: "Flamingos get their pink colour from the beta-carotene in the brine shrimp and algae they filter every day.",
  },
  {
    id: "macaw",
    birdName: "Kingfisher",
    shoeId: "kingfisher",
    frameColor: "#0d9488",
    bgGradient: ["#0f766e", "#134e4a"],
    accentColor: "#f59e0b",
    fact: "A kingfisher's beak enters the water with almost zero splash—its shape inspired the nose of Japan's bullet trains.",
  },
  {
    id: "raven",
    birdName: "Rook",
    shoeId: "rook",
    frameColor: "#2f3640",
    bgGradient: ["#353b48", "#1e272e"],
    accentColor: "#dcdde1",
    fact: "Rooks remember faces for years and will drop stones into water vessels to raise the level enough to drink.",
  },
  {
    id: "robin",
    birdName: "Robin",
    shoeId: "robin",
    frameColor: "#b33939",
    bgGradient: ["#cd6133", "#40407a"],
    accentColor: "#ff793f",
    fact: "Robins are among the first birds to sing before dawn and the last to stop at dusk, even under city streetlights.",
  },
  {
    id: "cardinal",
    birdName: "Cardinal",
    shoeId: "cardinal",
    frameColor: "#a81c1c",
    bgGradient: ["#7a1414", "#1f050d"],
    accentColor: "#ff4757",
    fact: "Unlike most North American songbirds, both male and female cardinals sing—often trading phrases from the same branch.",
  },
];

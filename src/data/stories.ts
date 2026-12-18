export interface StoryItem {
  id: string;
  title: string;
  boxColor: string;
  paperColor: string;
  body: string[];
  caption: string;
  photoTheme: "newspaper" | "laces" | "cedar" | "chalk" | "rain" | "sole";
}

export const STORIES: StoryItem[] = [
  {
    id: "wet-shoes",
    title: "Wet shoes want newspaper",
    boxColor: "#c92a2a",
    paperColor: "#f7f3ea",
    caption: "After a downpour, never near a heater.",
    photoTheme: "newspaper",
    body: [
      "Heat shrinks leather faster than water ever could. Put a soaked boot next to a radiator and the upper tightens while the glue softens.",
      "Instead, pull out the footbed, loosen the laces all the way down, and stuff the toe with crumpled black-and-white newspaper.",
      "Swap the paper after two hours. By morning the moisture is in the paper, and the shoe still fits the foot that broke it in.",
    ],
  },
  {
    id: "surgeon-knot",
    title: "Why laces come undone",
    boxColor: "#2d436e",
    paperColor: "#f4f6fa",
    caption: "One extra twist keeps the bow horizontal.",
    photoTheme: "laces",
    body: [
      "A standard bow sits vertically when you tie it the wrong way round. Every step whips the loops sideways until the knot shakes loose.",
      "Watch how the bow lies across your tongue: if it points up and down towards toe and heel, reverse the first half-hitch or wrap the loop twice.",
      "That single extra turn—the surgeon's loop—locks under tension and still pulls free with one tug at the end of the day.",
    ],
  },
  {
    id: "cedar-rest",
    title: "A day off on cedar",
    boxColor: "#9e6b43",
    paperColor: "#faf5ef",
    caption: "Your feet leave half a cup of salt water.",
    photoTheme: "cedar",
    body: [
      "Even on a cool walk, leather absorbs moisture from the inside. Wearing the same pair two days running never lets the fibres relax.",
      "Unvarnished red cedar shoe trees pull that dampness out while holding the vamp smooth so deep creases don't crack.",
      "Give every leather pair twenty-four hours on wood between outings and the uppers will outlast three resoles.",
    ],
  },
  {
    id: "chalk-soles",
    title: "Keep the foxing chalky",
    boxColor: "#3a3d38",
    paperColor: "#f4f4f1",
    caption: "Pencil erasers beat harsh bleach.",
    photoTheme: "chalk",
    body: [
      "White rubber sidewalls pick up kerb scuffs and grass stains on their very first week out.",
      "Skip bleach, which turns rubber brittle and yellow in sunlight. A plain white vinyl eraser lifts tyre marks dry in ten seconds.",
      "For stubborn dirt in the textured toe bumper, a damp toothbrush with a drop of mild dish soap brings back the matte chalk finish.",
    ],
  },
  {
    id: "suede-brush",
    title: "Never fear rain on suede",
    boxColor: "#d65a31",
    paperColor: "#fcf4f0",
    caption: "Let mud dry completely before you touch it.",
    photoTheme: "rain",
    body: [
      "Wiping wet mud into suede only drives grit deeper into the nap. Walk home, let the spots dry chalk-hard, then brush them off.",
      "A crepe brush or stiff horsehair bristles lift the flattened fibres right back up. Finish by brushing the whole upper in one direction.",
      "Water spots fade when you steam the shoe briefly over a kettle and brush the nap while it is still warm.",
    ],
  },
  {
    id: "heel-strike",
    title: "Read your own heels",
    boxColor: "#0d9488",
    paperColor: "#f0faf8",
    caption: "The rubber tells you how you land.",
    photoTheme: "sole",
    body: [
      "Turn your oldest pair upside down. Almost everyone wears down the outside corner of the heel first—that is normal pronation.",
      "If the inner arch collapses or the big-toe edge wears flat before the heel, your next pair needs firmer midfoot support.",
      "Replace or cobble a worn heel before the wear reaches the midsole foam, and the whole shoe keeps its balance.",
    ],
  },
];

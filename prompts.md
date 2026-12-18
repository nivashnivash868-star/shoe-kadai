# Prompts: build your own Roost

Short prompts for an AI coding agent, one for each part of the page, in the order to paste them.
They say what to build and how it should feel. The details are yours to decide, so your site
will not be a copy.

**Tips**

- Paste the master brief first, then one prompt at a time, and check the result before the next.
- Give the agent the matching screenshot from the table below.
- Look at every step on a laptop and on a phone.
- For the hard parts, give the agent the matching part of [pseudocode.md](pseudocode.md).

## What you need to bring

| What | Details |
|---|---|
| Shoe models | Thirteen 3D scans of shoes, with their photo textures. Free scans work well. |
| Bird films | Five short films of the birds, with a licence that lets you reuse them. |
| Photos | Six photos of shoes in real life, one for each story. |
| Typefaces | One tall condensed face for headlines, one wide face for buttons, one for text. |
| A logo | A drawing of a shoe with the name inside it, as clean outlines. |

## Contents

| # | Prompt | Screenshot |
|---|---|---|
| 0 | [Master brief](#0-master-brief-paste-this-first) | [01-hero.jpg](screenshots/01-hero.jpg) |
| 1 | [Shoes, prices and design](#1-shoes-prices-and-design) | · |
| 2 | [One canvas and the scroll](#2-one-canvas-and-the-scroll) | · |
| 3 | [Shoe models that look real](#3-shoe-models-that-look-real) | · |
| 4 | [Preloader: the logo takes a step](#4-preloader-the-logo-takes-a-step) | [02-preloader.jpg](screenshots/02-preloader.jpg) |
| 5 | [Nav: a bird on a wire](#5-nav-a-bird-on-a-wire) | · |
| 6 | [Pick: one shoe, one sun](#6-pick-one-shoe-one-sun) | [01-hero.jpg](screenshots/01-hero.jpg) |
| 7 | [The flight between screens](#7-the-flight-between-screens) | · |
| 8 | [Look: the shoe in five layers](#8-look-the-shoe-in-five-layers) | [03-look.jpg](screenshots/03-look.jpg) |
| 9 | [Line: shoes on a rail](#9-line-shoes-on-a-rail) | [05-line.jpg](screenshots/05-line.jpg) |
| 10 | [Packing: a box that folds itself](#10-packing-a-box-that-folds-itself) | [06-packing.jpg](screenshots/06-packing.jpg) |
| 11 | [Walk: nobody in them](#11-walk-nobody-in-them) | [08-walk.jpg](screenshots/08-walk.jpg) |
| 12 | [Ball: a wall of shoes](#12-ball-a-wall-of-shoes) | [09-ball.jpg](screenshots/09-ball.jpg) |
| 13 | [Portraits: step into the frame](#13-portraits-step-into-the-frame) | [11-portraits.jpg](screenshots/11-portraits.jpg) |
| 14 | [Stories: photos in a shoebox](#14-stories-photos-in-a-shoebox) | [13-stories.jpg](screenshots/13-stories.jpg) |
| 15 | [Nest: the pile](#15-nest-the-pile) | [15-nest.jpg](screenshots/15-nest.jpg) |
| 16 | [Phones](#16-phones) | [16-phones.jpg](screenshots/16-phones.jpg) |
| 17 | [Fast loading](#17-fast-loading) | · |
| 18 | [Final check](#18-final-check) | · |

---

## 0. Master brief (paste this first)

```text
Build a one-page 3D shoe shop called Roost. Thirteen shoes, each named after a bird. A demo shop.
Eight screens, each one window tall: Pick, Look, Line, Walk, Ball, Portraits, Stories, Nest.
Stack: Next.js, React, three.js, GSAP, Lenis, Rapier for physics, plain CSS. One canvas for all 3D.
The first screen is a dark room. Every other screen is white paper, and all colour comes from shoes.
Phones, the keyboard and reduced motion must work on every screen.
Set up the project and eight empty screens with their names, then wait for the next prompt.
```

---

## 1. Shoes, prices and design

```text
One data file for the thirteen shoes: bird name, one dry line, cut (high, low, boot), price in rupees.
Give each shoe its own small set of colours: main, dark, plate, headline, sun, and a near-black room.
A two-line headline for each, flat and short, like "Red / digs in." or "Stripes / bite back."
One small shared store holds the chosen shoe, the size, the bag and which screen you are on.
Design: white pages, one dark ink, tall condensed headlines, black pill buttons.
All sizes come from one unit, based on the largest wide frame that fits inside the window.
```

---

## 2. One canvas and the scroll

```text
One WebGL canvas fixed behind the page. Each screen of the page is a 3D room with its own scene.
Lenis smooths the wheel and runs from the GSAP ticker, so scroll and 3D always share a frame.
Every frame, draw only the one or two rooms in view, each shifted by how far the page has scrolled
(pseudocode 1). Text and buttons are normal HTML on top.
If you stop close to a screen, the page finishes the move by itself. Some screens hold still while
you scroll through what happens on them (pseudocode 2).
```

---

## 3. Shoe models that look real

```text
Prepare every scan the same way: one unit long, centred, toe to the right, sole on the floor.
Export three versions: a full one, a phone one with a smaller texture, and a light one for far views.
Light every room alike: a photo studio picture for reflections and one soft key light with a shadow.
Add a fine tiled leather grain on top of the scan's photo, so close-ups stay crisp.
The white floor is seamless studio paper with a soft shadow and a blurred mirror image of the shoe.
Use one material for all shoes, and send textures to the graphics card before they are shown.
```

---

## 4. Preloader: the logo takes a step

```text
White page, black ink. A drop falls and splashes into a sole, and the shoe logo builds on top of it.
Draw it on a canvas in a Web Worker, so it stays smooth while the 3D engine loads.
When the first shoe is ready, the logo takes one step, bending at the ball of the foot, then kicks
off, does one backflip while it shrinks, and lands exactly on the logo in the nav (pseudocode 3).
The white sheet sinks away under the kick and the first screen is already moving behind it.
Seen it before on this visit, or reduced motion: play only the short end, or just fade.
```

---

## 5. Nav: a bird on a wire

```text
The menu is a wire across the top. The words Pick, Look, Line, Walk, Ball, Portraits, Stories and
Nest hang from it, and a small shopping bag with a counter swings from its end.
A little red bird stands on the wire above the current word and hops to the next one as you scroll.
The wire is a plucked string: the bird's weight bends it, and landings and the cursor make it ring
(pseudocode 4). Cream on the dark first screen, dark ink on the white ones.
On phones: logo, bag and a menu button that opens a full list.
```

---

## 6. Pick: one shoe, one sun

```text
A dark room with a wet floor. One big glowing sun, one shoe floating in front of it, and the headline
in the shoe's colour, with a "Shop" button and the price.
Swipe, use the arrows or the dots, one per shoe. The next shoe comes out of the light and the last one
leaves past your shoulder, while the sun burns over to its new colour from the middle outwards.
The floor smears the sun into long streaks, and the shoe blocks part of them (pseudocode 5).
Keep the motion slow and calm. The headline stays flat: no 3D letters here.
```

---

## 7. The flight between screens

```text
The chosen shoe travels with the visitor from Pick to Look to Line. It never cuts or fades.
Scroll drives it: one straight path across the window and one slow turn, forwards and backwards.
Draw the flying shoe last, over both rooms, while a shadow-only copy waits where it will land
(pseudocode 6). Keep it clear of the headline as it leaves.
On the way to Look it opens into its layers, and on the way to Line it closes again.
Let the shoe trail the scroll a touch, so each notch of the wheel becomes one soft move.
```

---

## 8. Look: the shoe in five layers

```text
The shoe hangs apart over its plate: Upper, Sock, Footbed, Springs, Sole. Each has one short line.
The screen holds still while you scroll. Each layer in turn comes forward, turns to show itself, and
a drawn arrow runs from its name to the part, with the little bird sitting on the line.
Upper and sole are cut from the scan along a seam measured on each shoe. The layers between them
are built from the shoe's own footprint (pseudocode 7).
Sizes 6 to 11, "Add to bag", and "Snap it shut" to close the stack. "Open it up" opens it again.
```

---

## 9. Line: shoes on a rail

```text
All thirteen shoes ride on plates along a bent rail, past a wall of letters that spell the name of
the shoe in front. Drag the rail, use the arrow keys, or turn a tuning dial at the bottom right.
Each shoe on its way to the front hops off its plate and turns once. Landing shakes the rail.
The old name falls over like dominoes and the new one stands up letter by letter (pseudocode 8).
The room picks up the shoe's colour from behind. A few loose feathers blow about as the rail slides.
Bottom left: the price, "Tap your size and we'll box it up." and the sizes.
```

---

## 10. Packing: a box that folds itself

```text
Tap a size and the shoe is packed where it stands. A flat sheet of card folds up into a shoebox in
the shoe's colour with its name printed on it, tissue paper goes in, and the shoe lies down in it.
The paper folds over, the lid shuts, and the closed box flies in one curve to the bag in the nav.
The bag swings and counts up, and a new shoe pops up on the plate (pseudocode 9).
It takes a few seconds and hurries if you tap again or scroll on. The same box works on every screen.
The bag opens a side panel: pairs, sizes, one more, one less, a rolling total, "Check out" as a demo.
```

---

## 11. Walk: nobody in them

```text
"WALK IT OFF" in white 3D letters, and a pair of shoes that walks past them with nobody in them.
The screen holds still and scroll says how far they should be, but they always get there in whole
steps at a walking pace, so a foot never hangs in the air (pseudocode 10).
The soles bend at the ball of the foot: the heel comes up, the toes push off, the heel lands first.
Each step leaves a wet print with a bird's foot in it, and paint climbs the letters they have passed.
Standing still, one foot taps its toes. Tap the floor and the pair jumps.
```

---

## 12. Ball: a wall of shoes

```text
The whole shop as a wall of small shoes wrapped round a ball. Drag to spin it. It has no end.
Tap or press plus to step closer: the ball opens out into a flat wall you can slide any way.
Tap a shoe and it comes to you, with its price, sizes and a buy button. Escape or "Step back" returns.
One pill bar at the bottom changes with what you need: first Everything, Boots, Under 12,000 and the
cuts, then "Step back", then the buy button. A filter blows the old shoes out and brings new ones in.
Use the light models, drawn in one go per shoe, with the full model only close up (pseudocode 11).
```

---

## 13. Portraits: step into the frame

```text
"Family portraits": five lacquered picture frames on a white wall, with films of the real birds.
Out of every frame climbs the shoe named after that bird, standing on the ledge. Frames rock a bit.
The film hangs a little behind the opening, so leaning left shows you more of its right side.
Tap a frame and you walk into it: the film fills the window, the shoe stands in front of it, and you
can turn it. Show the bird's name, one true fact, a shop button and "Back to the wall".
Start the films one after another and only while they can be seen (pseudocode 12).
```

---

## 14. Stories: photos in a shoebox

```text
"Kept in a shoebox": a box arrives shut, its lid flips off, and six photos spring up like cards.
The screen holds still while you scroll, and each small push brings up the next photo (pseudocode 2).
The box changes colour for each story, and its title rolls over on the side like an old sign.
"Read the back" lifts the photo out over the rim, turns it round and shows the story on the back,
as real text. "See the photo" turns it again, and closing puts it back in the box (pseudocode 13).
Write six short, useful stories, like how to dry wet shoes or why laces come undone.
```

---

## 15. Nest: the pile

```text
The last screen: ROOST in big red letters, and every shoe in the shop falls on it and piles up.
It is real physics. Grab a shoe and throw it, tap the floor and everything nearby bounces, and a
button drops another one. Give each shoe a simple solid shape made from its own points
(pseudocode 14). Let the pile go to sleep when nothing moves.
Around it: "New birds, by post" with an email field that only says thanks, footer links, the credits
for models, films and photos, and "Back to the top".
```

---

## 16. Phones

```text
Give every screen its own upright layout: shoe in the middle, words above, buttons in thumb reach.
The canvas keeps its size when the address bar slides away, and bottom buttons sit above that bar.
Swipe sideways to change shoes and up to scroll. A sideways swipe must never scroll the page.
On Look, the arrow goes straight up from the layer's name. On Portraits, the frames shrink together.
Phones on their side get a wide layout with smaller words. Keep the notch clear.
Load the phone models, smaller films and smaller photos there.
```

---

## 17. Fast loading

```text
Only the first screen stands between a visitor and the site: one shoe, one room, nothing else.
Build the other rooms afterwards, nearest first, in small steps, and only while the page stands still.
Draw every new room once, tiny, before it is seen, so the first scroll has nothing left to prepare
(pseudocode 15). Then fetch the other shoes, the films, the photos and the physics, one at a time.
Shadows and reflections take turns, one per frame. Time the busiest moment once and pick a sharpness
that fits the device, with a floor so it never looks soft (pseudocode 16).
```

---

## 18. Final check

```text
Go through the page on a laptop, a small laptop, a phone upright and on its side, and a tablet.
Nothing may be cut off, nothing may hide under the nav, and nothing may scroll sideways.
Scroll fast and slow, up and down: every shoe must land, and Walk and Stories must finish first.
Buy from Look, Line and Ball, and open and close every frame, photo and panel, also by keyboard.
Check it with reduced motion, with a slow network and on a slow phone, with a clean console.
Then measure the loading time and the frame times, and write down before and after.
```

# How we made Roost

Roost is a one-page demo shop for thirteen shoes, each named after a bird. The idea in one sentence: **pick a shoe and it comes with you.** The shoe you choose on the first screen flies down the page, opens into its layers, lands on a rail, gets packed in a box and walks off by itself.

This document explains how it was put together. There is no source code here. The mechanics are in [pseudocode.md](pseudocode.md). To build it yourself with an AI coding agent, use [prompts.md](prompts.md).

![The first screen: a red boot in front of a big pink sun, with the headline Red digs in](screenshots/01-hero.jpg)

## Contents

1. [The stack](#1-the-stack)
2. [Five decisions that shaped everything](#2-five-decisions-that-shaped-everything)
3. [The design](#3-the-design)
4. [Section by section](#4-section-by-section)
5. [Preparing the models, films and photos](#5-preparing-the-models-films-and-photos)
6. [Making it fast](#6-making-it-fast)
7. [Phones](#7-phones)
8. [How it was tested](#8-how-it-was-tested)
9. [What we would tell someone starting today](#9-what-we-would-tell-someone-starting-today)

---

## 1. The stack

| Layer | Tool |
|---|---|
| Framework | Next.js and React |
| 3D | three.js, used directly, with small shaders of our own |
| Motion | GSAP for timed moves, hand-written springs for everything that gets touched |
| Scroll | Lenis for the wheel, the phone's own scrolling on touch |
| Physics | Rapier, only for the last screen |
| State | zustand, one small store |
| Styling | Plain CSS |
| Type | Anton for the first screen and the menu, three cuts of Special Gothic for the rest |

There is no CSS framework, no 3D wrapper and no backend. Nothing is charged and nothing ships.

---

## 2. Five decisions that shaped everything

### One canvas for the whole page
There is a single 3D canvas, fixed behind the page. Each screen is a room in it. While you scroll between two screens, both rooms are drawn, each in its own strip. That is what lets one shoe leave a room and arrive in the next without a cut.

### One shoe, all the way down
The chosen shoe is never swapped for a picture. It travels in a straight line with one slow turn, and only the scroll decides where it is, so it also flies back up. Early versions with more tumbling looked restless. One calm turn was the right amount.

### Colour comes from the shoes
The pages are white paper and the text is one dark ink. Everything else, from the sun and the plates to the box, the letters and the paint, takes its colour from the shoe on show. The first screen is the only dark room.

### Some screens hold still
Look, Walk and Stories stay in place while you scroll through what happens on them. The page moves on only when the last move is finished, so you never leave a shoe with one foot in the air.

### Real things
The shoes are 3D scans of real shoes. The birds are films of real birds. The stories are advice that works, like how to dry wet shoes. It keeps a playful page honest.

---

## 3. The design

**Colours.** One ink, `#17120f`, on white. Each shoe brings six colours of its own, among them a main colour, one for its plate, one for its sun and a near-black for its dark room. The sun is often a surprise: the red boot gets a pink one, the pink shoe a red one.

**Type.** Headlines are tall and condensed, so a short name can fill the window. Prices and buttons use a very wide cut. Headlines are flat and calm. The big 3D letters are kept for the places where something touches them: shoes knock them over, paint climbs them, the pile lands on them.

**Words.** Two-line headlines of two to four words: "Stripes / bite back." "Navy / straps in." Every shoe also has one dry sentence, such as "Sky-blue canvas. Goes missing at noon."

**Motion.** Heavy things land and settle. When a shoe comes down, the plate, the rail and the letters near it feel it. Springs do that work, so a move can be interrupted at any time.

**The bird.** A small red bird sits on the menu wire above the screen you are on. On the Look screen it sits on the line that points at the layer being explained.

---

## 4. Section by section

### Preloader
A drop of ink falls, splashes into a sole, and the logo builds up on it: a shoe made of letters. When the first real shoe is ready, the logo takes one step, bending at the ball of the foot. Then it kicks off, does a backflip while it shrinks, and lands on the logo in the menu.

![The preloader: a shoe made of letters in black ink on white](screenshots/02-preloader.jpg)

It is drawn on its own thread, so it stays smooth while the 3D engine loads next to it. Before it leaves, it waits for a few quick frames in a row, because loaded is not the same as smooth.

### The menu wire
The menu is a wire with the words hanging from it and the shopping bag swinging at its end. It behaves like a plucked string: the bird bends it, the bag weighs it down, and brushing it with the cursor makes it ring.

### Pick
One dark room, one sun, one shoe. Swipe, use the arrows or tap a dot. The next shoe comes out of the light and the last one leaves past your shoulder, while the new colour burns outwards from the middle of the sun. The wet floor stretches the sun into long streaks, and the shoe blocks part of them.

### Look
On the way down the shoe opens into five layers: upper, sock, footbed, springs and sole.

![The red boot in five layers over its plate, each one named with an arrow](screenshots/03-look.jpg)

The upper and the sole are the real scan, cut along a seam that was measured on every shoe. What lies between them is not in the scan, so it is built from the outline of the cut. That is why the footbed and the springs fit every shoe exactly.

The screen holds still while you scroll, and the layers take turns. Each one comes forward and turns to its best side, and an arrow runs to it from its name.

![The springs lifted forward, with an arrow from the word Springs](screenshots/04-look-springs.jpg)

### Line
All thirteen shoes ride on a bent rail past the name of the one in front, in letters taller than the shoe. A tuning dial at the bottom moves the rail too. Each shoe on its way to the front hops off its plate, turns once and lands, and the bump runs along the rail under the others. The old name falls over like dominoes before the new one stands up.

![The navy Jackdaw high-top in front of its name in huge blue letters](screenshots/05-line.jpg)

### Packing
Tap a size and a flat sheet of card folds up into a box around the shoe. Paper goes in, the shoe lies down, the lid shuts, and the box flies to the bag in the menu. The box is cut to the measurements of that shoe and printed with its name and size.

![The shoebox standing open with the Jackdaw lying in it](screenshots/06-packing.jpg)

The same box is used on three screens. If you tap again or scroll on, it does not stop. It hurries.

![The bag panel with one pair, the total and the Check out button](screenshots/07-bag.jpg)

### Walk
"Walk it off", and a pair of shoes walks past the words with nobody in them. Scroll tells them how far to go, but they always get there in whole steps at their own pace. The soles bend, the heel comes down first, and each step leaves a wet print with a bird's foot in it. Paint climbs up every letter they have passed.

![Two red boots walking past the words Walk it off, with half the letters painted](screenshots/08-walk.jpg)

### Ball
The whole shop on a ball you can spin. Step closer and the ball opens out into a flat wall without an end.

![A ball made of small shoes, with a bar of filters under it](screenshots/09-ball.jpg)

Tap a shoe and it comes to you while the others fade back. One bar at the bottom turns into whatever you need next: filters, a way back, or the buy button.

![One shoe picked from the wall, with its price and a Buy now button](screenshots/10-ball-pick.jpg)

### Family portraits
Five lacquered frames with films of real birds in them, and the shoe named after each one climbing out over the edge. The film hangs a little behind the frame, so the view shifts as you move, like a window.

![Five picture frames with birds and the shoes named after them](screenshots/11-portraits.jpg)

Tap a frame and you walk into it. There is one fact about the bird, and you can turn the shoe.

![Inside the flamingo portrait, with the pink shoe in front of the bird](screenshots/12-flamingo.jpg)

### Stories
A shoebox full of photos. The lid comes off, six prints spring up, and each push of the wheel brings the next one forward. The box changes colour with every story, and its title rolls over on the side.

![A red shoebox with photos standing in it and the title Wet shoes want newspaper](screenshots/13-stories.jpg)

Lift a photo out, turn it over, and the story is on the back. The story is real text laid exactly over the turning paper, so it is sharp and can be selected.

![The back of a photo with a short story about drying wet shoes](screenshots/14-story.jpg)

### Nest
The last screen drops every shoe in the shop on the name. This one is real physics: grab a shoe and throw it, or tap the floor and make the pile jump.

![The name Roost in red letters with a pile of shoes in front of it](screenshots/15-nest.jpg)

---

## 5. Preparing the models, films and photos

- **Shoes.** Thirteen free 3D scans. Each one was turned the same way and scaled to the same length, so every shoe fits every plate, box and step. The scans are right shoes; the left shoe of a pair is its mirror image.
- **Three versions of each.** A full one of about 370 KB, a phone one of about 150 KB, and a light one of about 80 KB for the wall, the pile and anything far away.
- **Seam.** For each shoe, the line between upper and sole was read off the scan at eight spots from heel to toe.
- **Films.** Five clips of real birds, trimmed, cropped and looped without sound. Phones get a smaller copy.
- **Photos.** Six free photos, one for each story, in two sizes.
- **Credits.** All of it has a licence that allows reuse, and the site names every maker. The same list is at the end of [README.md](README.md#credits).

---

## 6. Making it fast

An earlier version looked right but took far too long to open. These numbers compare the page before and after the speed work, on the same computer, with the network slowed down on purpose and, for the phone, a processor slowed to a quarter:

| | Before | After |
|---|---|---|
| Page ready, laptop | 15.3 s | 5.0 s |
| Page ready, slow phone | 36.5 s | 8.6 s |
| Data before the first screen, laptop | 8.3 MB | 1.0 MB |
| Data before the first screen, phone | 6.6 MB | 0.8 MB |
| Longest freeze on arriving at Ball | 97 to 174 ms | 63 ms |

Without the slowdown, the finished page is ready in about three and a half seconds. The logo's film plays during that time, so the wait has something to look at.

| Problem | Fix |
|---|---|
| Visitors waited for all thirteen shoes | Only the first shoe and the first room stand in the way. The rest is built while you look at it. |
| Building a room froze the page | Rooms are built in small steps, nearest first, and only while the page stands still |
| The first look at a new room stuttered | Every room is drawn once, tiny and unseen, before you get there |
| Phones loaded laptop files | Phone models, films and photos of their own. The sharp texture follows when nothing moves. |
| Five bird films started at once | They load one by one and start a moment apart |
| Shadows and reflections were drawn in every frame | They take turns, one per frame |
| Some devices are simply slower | The page times its busiest moment once and picks a sharpness to match, with a floor so it never looks soft |

On the laptop we tested with, a normal frame while scrolling now takes 7 ms. A few single frames, when a new room comes in, still take 50 to 110 ms.

---

## 7. Phones

- **Every screen has an upright layout.** The shoe stays in the middle and as wide as the window allows, words go above it, and buttons sit where a thumb reaches them.
- **The same scenes, framed again.** On the Look screen the names of the layers stand in one row and the arrow goes straight up. The five portraits move closer together until they fit.
- **The address bar.** When it slides away, the page pretends nothing happened. The canvas keeps its size, so nothing jumps, and the bottom buttons always stay above the bar.
- **Sideways means shoes, up means page.** The two gestures never get in each other's way.
- **On its side,** a phone gets the wide layout with smaller words.

![Four phone screens: Pick, Look, Line and Family portraits](screenshots/16-phones.jpg)

---

## 8. How it was tested

- Every screen was photographed on a laptop, on upright phones in two sizes and on a phone on its side, and a script checked that nothing sticks out sideways and that the console stays clean.
- A script bought shoes from the Look and Line screens, opened the bag, picked a shoe from the wall, walked into a portrait and read a story, on laptop and phone, with real clicks and taps.
- Loading and scrolling were measured before and after, always on the same computer.
- Then by eye, again and again. A script can tell that a shoe is on the screen, but not that it looks heavy.

It was tested in a browser that behaves like a phone, not yet on a shelf full of real ones.

---

## 9. What we would tell someone starting today

1. **Get one shoe right first.** Light, shadow and the contact with the floor are what make it real. The other twelve are then free.
2. **Give every model the same size and direction** before you write a line of the page. Boxes, plates and footsteps all depend on it.
3. **Decide what scroll controls and what time controls.** Scroll says where the pair should be. Walking there is the shoe's own business.
4. **Let things finish.** A page that waits half a second for a foot to land feels better than one that obeys at once.
5. **Load for the first screen only,** and treat everything else as a to-do list.
6. **Draw it once before it is seen.** Most stutters are the graphics card meeting something for the first time.
7. **Measure before you fix,** and measure again on the same machine afterwards.
8. **Calm down.** Nearly every time we removed a spin, a bounce or an effect, the page got better.

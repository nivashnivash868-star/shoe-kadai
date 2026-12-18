# Pseudocode: how the moving parts of Roost work

Language-agnostic steps that explain the logic. This is not the source code and is not copied from
it. The prompts in [prompts.md](prompts.md) point to the parts here.

**Conventions:** `dt` is the time since the last frame. `→` means "leads to". `#` starts a note on
why. A spring pulls a value towards a target and lets it overshoot a little before it settles.

## Contents

1. [One canvas, eight rooms](#1-one-canvas-eight-rooms)
2. [Screens that hold still](#2-screens-that-hold-still)
3. [The logo that lands in the nav](#3-the-logo-that-lands-in-the-nav)
4. [The wire and the bird](#4-the-wire-and-the-bird)
5. [The sun and the wet floor](#5-the-sun-and-the-wet-floor)
6. [One shoe across three screens](#6-one-shoe-across-three-screens)
7. [Taking a scan apart](#7-taking-a-scan-apart)
8. [The rail and the falling name](#8-the-rail-and-the-falling-name)
9. [The box that folds itself](#9-the-box-that-folds-itself)
10. [Walking in whole steps](#10-walking-in-whole-steps)
11. [A ball that opens into a wall](#11-a-ball-that-opens-into-a-wall)
12. [Frames with depth](#12-frames-with-depth)
13. [A photo with a back](#13-a-photo-with-a-back)
14. [The pile](#14-the-pile)
15. [Building rooms behind the scenes](#15-building-rooms-behind-the-scenes)
16. [Sharp and smooth](#16-sharp-and-smooth)

---

## 1. One canvas, eight rooms

```text
ONCE: one renderer on a canvas fixed behind the page ; each screen has its own room (a scene)
EVERY FRAME: p = how many screens have been scrolled, like 2.4
    FOR the one or two rooms in view: q = p − its number
        update the room with q and dt, then draw it shifted up by q windows, inside its own strip
    rooms out of view do nothing
# the seam between two rooms always sits exactly where the page's own edge is
```

---

## 2. Screens that hold still

```text
some screens are taller in the page than on the glass: Look, Walk and Stories
WHILE inside such a stretch: the room stays put, and the extra scroll becomes its own progress
Stories: a small push → the next photo, and the page glides to that photo's place
    # so the next push always gives the next photo, however the visitor scrolls
IF the visitor scrolls hard: hold the page at the end until the last move has finished
    a click in the menu goes straight past
```

---

## 3. The logo that lands in the nav

```text
IN A WORKER: draw drop → splash → sole → the logo, all from one set of outlines
    a bend is added to the outlines at the ball of the foot, so the logo can walk
WHEN the first shoe is loaded: take one step ; then wait for a few quick frames in a row
    # loaded is not the same as smooth
measure the real logo in the nav ; fly there with one backflip while shrinking
on landing, swap the drawing for the real logo in the same frame
```

---

## 4. The wire and the bird

```text
the wire is a row of points ; each one is pulled towards its two neighbours, with a little drag
    the weight of the bird and the bag sets its resting bend
WHEN the screen changes: the bird hops in an arc to the next word, and its landing plucks the wire
WHEN the cursor brushes the wire: push the points near it
draw one smooth line through the points ; hang each word and the bag from its spot
IF everything is nearly still → stop the loop        # an idle menu costs nothing
```

---

## 5. The sun and the wet floor

```text
the sun is one flat disc: solid face, hot edge, soft glow around it
WHEN the shoe changes: the new colour burns outwards from the middle of the disc
floor: for each pixel, look up the sun as if mirrored, and stretch it into long, broken streaks
    darken the streaks where the shoe stands in the way      # cheaper than a real mirror
the next shoe grows out of the light ; the last one leaves past the camera
only the shoe on show and its two neighbours are fetched
```

---

## 6. One shoe across three screens

```text
each screen has a "dock": where the shoe stands and which way it faces
f = how far the page is between two screens, 0 to 1
the shoe's place = a straight line between both docks, drawn in the window, not in the room
    # the camera moves between screens, so a path in the room would look bent
turn it once, slowly and evenly, over the whole way ; f alone decides, so it also runs backwards
draw it last, over both rooms ; a copy at the dock casts only the shadow
```

---

## 7. Taking a scan apart

```text
BEFOREHAND: mark the seam between upper and sole at a few spots along each shoe
WHEN needed: cut every triangle the seam crosses → two real pieces, and the edge of the cut
the edge is the footprint → build the footbed, the springs and a lining in exactly that shape
the sock: rings round the inside of the upper, smoothed until laces and straps are gone
scroll gives each layer its turn: it comes forward and turns to its best side
an arrow runs from its name to the nearest side of the layer
```

---

## 8. The rail and the falling name

```text
u = how many places a shoe is from the front ; the rail turns u into a spot on a bent curve
drag or dial moves the rail ; it always settles with one shoe at the front
WHEN a shoe comes to the front: hop off the plate, one full turn, land
    the landing sends a bump along the rail that lifts the other shoes as it passes
WHEN the front shoe leaves: knock its name over, letter by letter
WHEN the rail slows down: stand up the new name, sized to fit the window
```

---

## 9. The box that folds itself

```text
measure the shoe lying on its side → cut the card for that shoe and print its name on it
one timeline: walls fold up, long sides first → paper in → the shoe lies back and goes in
    → paper over → lid shuts → the box is set down → it flies to the bag
each wall hangs on its own crease, so folding is only a turn
the box stands where the shoe stood, and the next shoe waits until it has left
WHEN the visitor taps again or moves on: run the same timeline faster      # never cut it off
```

---

## 10. Walking in whole steps

```text
scroll → how far the pair should be, rounded to whole steps
the pair walks there at a walking pace, and keeps its own time     # scroll never stops a foot mid-air
FOR each foot: heel up with the toes down → push off → swing → heel lands → the sole rolls flat
    bend the sole at the ball of the foot ; keep the lowest point of the sole on the floor
WHEN a sole is flat: leave a print ; the letters near it rock and their paint climbs
the page may move on when the last letter is painted
```

---

## 11. A ball that opens into a wall

```text
the wall is a grid that repeats for ever ; every row holds whole sets of the same shoes
k = how close you stand, 0 to 1 ; place each shoe by a blend of "on the ball" and "on a flat wall"
draw all copies of one light model in one go
WHEN close: swap the shoes in front of you for detailed ones, fetched beforehand
WHEN the filter changes: blow the old shoes outwards, small and grey ; let the new ones drift in
WHEN a shoe is tapped: it leaves its square and comes to the visitor, and its square waits empty
```

---

## 12. Frames with depth

```text
cut a hole in the shape of the frame ; hang the film a little way behind it
    # moving the head then shows more of one side, as through a window
WHEN tapped: the camera moves in so that the picture grows by the same share each moment
    the film fills the window ; the shoe hops to the front and can be turned
fetch films when the visitor comes near ; start them one after another, a moment apart
    # starting five at once makes the page stutter
```

---

## 13. A photo with a back

```text
the photos stand in the box like a hand of cards ; the middle one stands tallest
WHEN "Read the back": lift the photo over the rim first, then straight towards the visitor
    turn it on the way ; halfway round, swap the picture for coloured paper
WHEN it has stopped: measure the paper on screen and lay real text over it
    # real text stays sharp and can be read aloud and selected
closing plays the same way back
```

---

## 14. The pile

```text
two screens before the end: fetch the physics engine, then one simple solid shape per shoe
    a solid wrapped tightly around the shoe's points is enough     # the real surface is far too slow
WHEN the screen arrives: drop the shoes one by one on the letters, which are solid too
grab → a soft pull towards the pointer ; let go → it keeps the speed of the hand
tap the floor → push everything nearby up and away
IF nothing has moved for a moment → let the physics sleep
```

---

## 15. Building rooms behind the scenes

```text
before the visitor: only the first room and one shoe ; the rest is a to-do list
WHILE the list is not empty: take the room nearest to where the visitor is
    wait until the page stands still, unless that room is almost in view
    build it in small steps, one per frame
    draw it once in a tiny corner that the same frame paints over      # now the card knows it
afterwards, one at a time: the other shoes, the films, the photos, the physics
```

---

## 16. Sharp and smooth

```text
shadow in one frame, reflection in the next ; two neighbouring rooms take opposite turns
    # nobody can see it, and it saves nearly half the work
ONCE, when all is built: time the busiest moment at full size → choose the sharpness from that
IF many frames in a row are late: go one step softer, but only while nothing moves
    never go below the floor for this kind of screen
phones start with the small texture and swap in the sharp one when the page stands still
```

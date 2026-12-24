<div align="center">

<img src="screenshots/01-hero.jpg" alt="The first screen of Roost: a red boot in front of a big pink sun, with the headline Red digs in" width="100%">

# ROOST

### Pick a shoe and it comes with you.

A one-page 3D shop for thirteen shoes, each named after a bird. The one you pick flies down the page, opens into its layers, gets packed in a box and walks off by itself.

**[Prompts](prompts.md)** &nbsp;·&nbsp; **[Pseudocode](pseudocode.md)** &nbsp;·&nbsp; **[How we made it](how-we-made.md)** &nbsp;·&nbsp; **[Screenshots](screenshots)**

`Next.js` &nbsp; `React` &nbsp; `three.js` &nbsp; `GSAP` &nbsp; `Lenis` &nbsp; `Rapier` &nbsp; `Plain CSS`

</div>

---

## What is in here

| File | What you get |
|---|---|
| 🧩 **[prompts.md](prompts.md)** | 19 short prompts for an AI coding agent, in the order to paste them |
| ⚙️ **[pseudocode.md](pseudocode.md)** | The logic behind 16 moving parts, in plain steps |
| 📖 **[how-we-made.md](how-we-made.md)** | The whole story: decisions, design, models, speed, phones, testing |
| 🖼️ **[screenshots](screenshots)** | All 16 pictures in full size |

> **The source code is private and is not in this repo.** Everything here is for building your own version.

---

## The page in one scroll

<div align="center">

**Logo takes a step** &nbsp;→&nbsp; **Pick a shoe** &nbsp;→&nbsp; **Look inside it** &nbsp;→&nbsp; **Slide the line** &nbsp;→&nbsp; **Pack it** &nbsp;→&nbsp; **Walk it off** &nbsp;→&nbsp; **Spin the ball** &nbsp;→&nbsp; **Meet the birds** &nbsp;→&nbsp; **Read the stories** &nbsp;→&nbsp; **Throw the pile**

<table>
<tr>
<td align="center" width="280"><h2>13</h2>shoes</td>
<td align="center" width="280"><h2>8</h2>screens</td>
<td align="center" width="280"><h2>1</h2>3D canvas</td>
</tr>
<tr>
<td align="center"><h2>5</h2>layers in every shoe</td>
<td align="center"><h2>5</h2>birds on film</td>
<td align="center"><h2>6</h2>stories in the box</td>
</tr>
</table>

</div>

---

## Take the tour

### 1. The logo takes a step

<img src="screenshots/02-preloader.jpg" alt="The preloader: a shoe made of letters in black ink on white" width="100%">

Ink drops, splashes into a sole and builds a shoe out of letters. When the page is ready, the logo takes one step, does a backflip and lands in the menu.

<sub>Build it: [prompt 4](prompts.md#4-preloader-the-logo-takes-a-step) · How it works: [pseudocode 3](pseudocode.md#3-the-logo-that-lands-in-the-nav)</sub>

<br>

### 2. Pick

The picture at the top of this page. One dark room, one sun, one shoe. Swipe, and the next one comes out of the light while the sun burns over to its colour. Above it, the menu is a wire with a bird on it.

<sub>Build it: [prompt 5](prompts.md#5-nav-a-bird-on-a-wire), [6](prompts.md#6-pick-one-shoe-one-sun) · How it works: [pseudocode 4](pseudocode.md#4-the-wire-and-the-bird), [5](pseudocode.md#5-the-sun-and-the-wet-floor)</sub>

<br>

### 3. Look

<img src="screenshots/03-look.jpg" alt="The red boot in five layers over its plate, each one named with an arrow" width="100%">

<img src="screenshots/04-look-springs.jpg" alt="The springs lifted forward, with an arrow from the word Springs" width="100%">

The shoe flies down with you and opens on the way. The screen holds still, and each scroll brings one layer forward to show what it does.

**The upper and the sole are the real scan, cut in two.** What lies between them is built from the outline of the cut, so it fits every shoe.

<sub>Build it: [prompt 7](prompts.md#7-the-flight-between-screens), [8](prompts.md#8-look-the-shoe-in-five-layers) · How it works: [pseudocode 6](pseudocode.md#6-one-shoe-across-three-screens), [7](pseudocode.md#7-taking-a-scan-apart)</sub>

<br>

### 4. Line

<img src="screenshots/05-line.jpg" alt="The navy Jackdaw high-top in front of its name in huge blue letters" width="100%">

Thirteen shoes ride on a bent rail past a name taller than the shoe. Each one hops to the front, turns once and lands, and the old name falls like dominoes.

<sub>Build it: [prompt 9](prompts.md#9-line-shoes-on-a-rail) · How it works: [pseudocode 8](pseudocode.md#8-the-rail-and-the-falling-name)</sub>

<br>

### 5. Pack it

<img src="screenshots/06-packing.jpg" alt="The shoebox standing open with the Jackdaw lying in it" width="100%">

<img src="screenshots/07-bag.jpg" alt="The bag panel with one pair, the total and the Check out button" width="100%">

Tap your size. A sheet of card folds up into a box cut for that shoe, paper goes in, the lid shuts, and the box flies to the bag in the menu.

<sub>Build it: [prompt 10](prompts.md#10-packing-a-box-that-folds-itself) · How it works: [pseudocode 9](pseudocode.md#9-the-box-that-folds-itself)</sub>

<br>

### 6. Walk

<img src="screenshots/08-walk.jpg" alt="Two red boots walking past the words Walk it off, with half the letters painted" width="100%">

Nobody is in them. Scroll says how far, but they always walk in whole steps, bend at the ball of the foot and leave wet prints. Paint climbs every letter they pass.

<sub>Build it: [prompt 11](prompts.md#11-walk-nobody-in-them) · How it works: [pseudocode 10](pseudocode.md#10-walking-in-whole-steps)</sub>

<br>

### 7. Ball

<img src="screenshots/09-ball.jpg" alt="A ball made of small shoes, with a bar of filters under it" width="100%">

<img src="screenshots/10-ball-pick.jpg" alt="One shoe picked from the wall, with its price and a Buy now button" width="100%">

The whole shop on a ball you can spin. Step closer and it opens out into a wall without an end. Tap a shoe and it comes to you.

<sub>Build it: [prompt 12](prompts.md#12-ball-a-wall-of-shoes) · How it works: [pseudocode 11](pseudocode.md#11-a-ball-that-opens-into-a-wall)</sub>

<br>

### 8. Family portraits

<img src="screenshots/11-portraits.jpg" alt="Five picture frames with birds and the shoes named after them" width="100%">

<img src="screenshots/12-flamingo.jpg" alt="Inside the flamingo portrait, with the pink shoe in front of the bird" width="100%">

Real birds on film, and the shoe named after each one climbing out of the frame. Tap a frame and you walk into it.

<sub>Build it: [prompt 13](prompts.md#13-portraits-step-into-the-frame) · How it works: [pseudocode 12](pseudocode.md#12-frames-with-depth)</sub>

<br>

### 9. Stories

<img src="screenshots/13-stories.jpg" alt="A red shoebox with photos standing in it and the title Wet shoes want newspaper" width="100%">

<img src="screenshots/14-story.jpg" alt="The back of a photo with a short story about drying wet shoes" width="100%">

A shoebox full of photos. Scroll to flip through them, lift one out and turn it over: the story is on the back.

<sub>Build it: [prompt 14](prompts.md#14-stories-photos-in-a-shoebox) · How it works: [pseudocode 2](pseudocode.md#2-screens-that-hold-still), [13](pseudocode.md#13-a-photo-with-a-back)</sub>

<br>

### 10. Nest

<img src="screenshots/15-nest.jpg" alt="The name Roost in red letters with a pile of shoes in front of it" width="100%">

Every shoe in the shop falls on the name. Grab one and throw it.

<sub>Build it: [prompt 15](prompts.md#15-nest-the-pile) · How it works: [pseudocode 14](pseudocode.md#14-the-pile)</sub>

<br>

### 11. The same on a phone

<img src="screenshots/16-phones.jpg" alt="Four phone screens: Pick, Look, Line and Family portraits" width="100%">

Same rooms, framed again for an upright screen. Swipe sideways for shoes, up for the page.

<sub>Build it: [prompt 16](prompts.md#16-phones) · How it works: [pseudocode 16](pseudocode.md#16-sharp-and-smooth)</sub>

---

## Fast, even on a slow phone

Measured before and after the speed work, with the network slowed down on purpose and the phone's processor slowed to a quarter:

| | Before | After |
|---|:---:|:---:|
| Page ready, laptop | 15.3 s | **5.0 s** |
| Page ready, slow phone | 36.5 s | **8.6 s** |
| Data before the first screen, laptop | 8.3 MB | **1.0 MB** |
| Data before the first screen, phone | 6.6 MB | **0.8 MB** |

Without the slowdown it opens in about three and a half seconds. What made the difference is in [how-we-made.md](how-we-made.md#6-making-it-fast).

---

## Build your own

1. **Collect your models, films and photos.** The list is at the top of [prompts.md](prompts.md).
2. **Paste the master brief** into your AI coding agent. It sets the rules for the whole project.
3. **Go prompt by prompt,** in order. Give the agent the matching screenshot each time.
4. **Keep [pseudocode.md](pseudocode.md) in the project,** so the agent can look up the difficult parts.
5. **Check every step** on a laptop and on a phone before you paste the next prompt.

It does not have to be shoes. Bags, watches, bottles or chairs work the same way: one good model each, the same size and direction, and a reason to follow it down the page.

<div align="center">
<br>

**Start here → [prompts.md](prompts.md)**

</div>

---

## Credits

Roost is a demo shop. Nothing is sold. The pictures above show work by these makers:

- **Shoe scans:** Google Scanned Objects, CC BY 4.0, modified.
- **Bird films,** from Wikimedia Commons, trimmed and cropped: flamingo by Giles Laurent (CC BY-SA 4.0), macaw by TV Brasil (CC BY 3.0), raven by Marc Plomp (CC BY-SA 3.0 NL), robin by NaIzletuSi (CC BY 3.0), cardinal by Robert Nunnally (CC BY 2.0).
- **Photos,** from Burst by Shopify, cropped: Mitul Shah, Samuel Young Lee, Matthew Henry, Vi Tran Thi Mong, Rocco Stoppoloni and Shopify Partners.


## Client website concept

**Portfolio demonstration · Footwear retail**

Interactive 3D product storytelling, scroll animation and product presentation.

This is a demonstration of a potential client website, not a claim of a commissioned project or an operational commercial service. Branding, content and integrations can be adapted to client requirements, subject to asset licensing and implementation scope.

[Explore the designer's portfolio](https://my-portfolio-fkmb.vercel.app/)

# Shoe Kadai — 3D Shoe Showcase HTML/CSS/JS UI Template

A clean, modular, zero-build-step 3D e-commerce showcase UI template built with semantic HTML5, separated CSS design tokens, vanilla ES Modules, and Three.js.

## Folder Structure

```text
shoe-kadai-themeforest/
├── index.html               # Semantic 8-screen markup + importmap
├── README-THEMEFOREST.md    # Documentation & customization guide
├── css/
│   ├── variables.css        # Brand colors, typography & spacing tokens
│   ├── layout.css           # Sticky screens, grids & responsive breakpoints
│   └── components.css       # Wire nav, buttons, callouts, bag drawer
└── js/
    ├── data.js              # 13 shoe catalog items + 6 stories
    ├── store.js             # Lightweight reactive state store
    ├── wire-nav.js          # Plucked-string wire navigation + mobile drawer
    ├── ui-interactions.js   # Size picker, story flip, bag & keyboard/wheel events
    └── three-scene.js       # Fixed WebGL canvas & 8-room scissor renderer
```

## Quick Start

Serve the folder with any static server (ES Modules require HTTP/HTTPS):

```bash
npx serve shoe-kadai-themeforest
```

## Customization

1. **Brand Colors & Fonts**: Edit `css/variables.css`.
2. **Products, Prices & Palettes**: Edit `SHOES` and `STORIES` in `js/data.js`.
3. **3D Models**: Replace `buildProceduralShoe` in `js/three-scene.js` with `GLTFLoader` to load your own `.glb` scans.
4. **Full Next.js + Rapier3D Source**: The complete Next.js 15 + GSAP + Lenis + Rapier3D version is included in the root `src/` directory.

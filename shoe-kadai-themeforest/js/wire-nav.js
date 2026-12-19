/* ==========================================================================
   Shoe Kadai — ThemeForest UI Kit: Bird-on-a-Wire Navigation
   ========================================================================== */

import { store } from "./store.js";

export function initWireNav(scrollToScreen) {
  const nav = document.getElementById("sk-wire-nav");
  const canvas = document.getElementById("sk-wire-canvas");
  const links = Array.from(document.querySelectorAll("[data-nav-screen]"));
  const mobileBtn = document.getElementById("sk-mobile-menu-btn");
  const drawer = document.getElementById("sk-mobile-drawer");
  const drawerClose = document.getElementById("sk-drawer-close");

  if (!nav || !canvas) return;
  const ctx = canvas.getContext("2d");

  const N = 48;
  const yPts = new Float32Array(N);
  const vPts = new Float32Array(N);
  let birdX = 180;
  let birdTargetX = 180;
  let birdHop = 0;
  let lastScreen = store.activeScreen;

  const getAnchorX = (idx) => {
    const el = links[idx];
    if (!el) return window.innerWidth * 0.2;
    const r = el.getBoundingClientRect();
    return r.left + r.width / 2;
  };

  birdX = getAnchorX(0);
  birdTargetX = birdX;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = nav.offsetHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    birdTargetX = getAnchorX(store.activeScreen);
  };
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener("mousemove", (e) => {
    if (e.clientY > nav.offsetHeight + 12) return;
    const startX = 116;
    const endX = window.innerWidth - 76;
    const t = (e.clientX - startX) / Math.max(1, endX - startX);
    if (t >= 0 && t <= 1) {
      const idx = Math.min(N - 1, Math.max(0, Math.floor(t * (N - 1))));
      vPts[idx] += 0.9;
    }
  });

  links.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.navScreen);
      scrollToScreen(idx);
    });
  });

  document.querySelectorAll("[data-drawer-screen]").forEach((btn) => {
    btn.addEventListener("click", () => {
      drawer.hidden = true;
      scrollToScreen(Number(btn.dataset.drawerScreen));
    });
  });

  mobileBtn?.addEventListener("click", () => {
    drawer.hidden = false;
  });
  drawerClose?.addEventListener("click", () => {
    drawer.hidden = true;
  });

  store.subscribe(() => {
    const s = store.activeScreen;
    nav.classList.toggle("is-dark", s === 0);
    nav.classList.toggle("is-light", s !== 0);
    links.forEach((l, i) => l.classList.toggle("is-active", i === s));

    if (s !== lastScreen) {
      lastScreen = s;
      birdTargetX = getAnchorX(s);
      birdHop = 1;
    }
  });

  function loop() {
    const w = window.innerWidth;
    const h = nav.offsetHeight;
    const wireY = 26;
    const startX = 116;
    const endX = w - 76;
    const span = Math.max(100, endX - startX);

    birdX += (birdTargetX - birdX) * 0.16;
    if (birdHop > 0.01) birdHop *= 0.88;
    else birdHop = 0;

    const birdIdx = Math.min(N - 1, Math.max(0, Math.floor(((birdX - startX) / span) * (N - 1))));
    for (let i = 1; i < N - 1; i++) {
      const force = (yPts[i - 1] + yPts[i + 1]) * 0.5 - yPts[i];
      const weight = i === birdIdx && birdHop < 0.2 ? 0.55 : 0;
      vPts[i] = (vPts[i] + force * 0.35 + weight * 0.18) * 0.91;
    }
    for (let i = 1; i < N - 1; i++) yPts[i] += vPts[i];

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = store.activeScreen === 0 ? "rgba(245,239,230,0.72)" : "rgba(20,20,22,0.72)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const x = startX + (i / (N - 1)) * span;
      const y = wireY + yPts[i];
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (w > 900) {
      const by = wireY + yPts[birdIdx] - 6 - Math.sin(birdHop * Math.PI) * 18;
      ctx.save();
      ctx.translate(birdX, by);
      ctx.fillStyle = "#d62828";
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.5, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6, -5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

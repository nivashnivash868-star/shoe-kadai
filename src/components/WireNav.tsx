"use client";

import { useEffect, useRef, useState } from "react";
import { SCREEN_NAMES, useRoostStore, roostStore } from "@/store/roostStore";

export default function WireNav({
  onSelectScreen,
}: {
  onSelectScreen: (idx: number) => void;
}) {
  const activeScreen = useRoostStore((s) => s.activeScreen);
  const bag = useRoostStore((s) => s.bag);
  const [menuOpen, setMenuOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const linkRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const navRef = useRef<HTMLElement | null>(null);

  const bagCount = bag.reduce((acc, item) => acc + item.qty, 0);
  const isDark = activeScreen === 0;

  // Bird-on-a-wire spring physics (pseudocode 4)
  useEffect(() => {
    const canvas = canvasRef.current;
    const navEl = navRef.current;
    if (!canvas || !navEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = 48;
    const yPts = new Float32Array(N);
    const vPts = new Float32Array(N);
    let birdX = 180;
    let birdTargetX = 180;
    let birdHop = 0;
    let lastScreen = roostStore.getState().activeScreen;
    let rafId = 0;
    let running = true;

    const getAnchorX = (idx: number) => {
      const btn = linkRefs.current[idx];
      if (!btn) return window.innerWidth * 0.2;
      const r = btn.getBoundingClientRect();
      return r.left + r.width / 2;
    };

    birdX = getAnchorX(lastScreen);
    birdTargetX = birdX;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = navEl.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      birdTargetX = getAnchorX(roostStore.getState().activeScreen);
      running = true;
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      if (e.clientY > navEl.offsetHeight + 12) return;
      const startX = 112;
      const endX = window.innerWidth - 76;
      const t = (e.clientX - startX) / Math.max(1, endX - startX);
      if (t >= 0 && t <= 1) {
        const idx = Math.min(N - 1, Math.max(0, Math.floor(t * (N - 1))));
        vPts[idx] += 0.9;
        running = true;
      }
    };
    window.addEventListener("mousemove", onMove);

    const unsub = roostStore.subscribe(() => {
      const s = roostStore.getState().activeScreen;
      if (s !== lastScreen) {
        lastScreen = s;
        birdTargetX = getAnchorX(s);
        birdHop = 1;
        running = true;
      }
    });

    const loop = () => {
      if (running) {
        const w = window.innerWidth;
        const h = navEl.offsetHeight;
        const wireY = 26;
        const startX = 112;
        const endX = w - 76;
        const span = Math.max(100, endX - startX);

        // Bird hop
        birdX += (birdTargetX - birdX) * 0.16;
        if (birdHop > 0.01) {
          birdHop *= 0.88;
          if (birdHop < 0.08) {
            const bIdx = Math.min(
              N - 1,
              Math.max(0, Math.floor(((birdX - startX) / span) * (N - 1)))
            );
            vPts[bIdx] += 1.6;
          }
        } else {
          birdHop = 0;
        }

        // String physics
        const birdIdx = Math.min(
          N - 1,
          Math.max(0, Math.floor(((birdX - startX) / span) * (N - 1)))
        );
        let energy = Math.abs(birdTargetX - birdX) + birdHop;

        for (let i = 1; i < N - 1; i++) {
          const force = (yPts[i - 1] + yPts[i + 1]) * 0.5 - yPts[i];
          const weight = i === birdIdx && birdHop < 0.2 ? 0.55 : 0;
          vPts[i] = (vPts[i] + force * 0.35 + weight * 0.18) * 0.91;
        }
        for (let i = 1; i < N - 1; i++) {
          yPts[i] += vPts[i];
          energy += Math.abs(vPts[i]);
        }

        ctx.clearRect(0, 0, w, h);

        // Draw wire
        const dark = roostStore.getState().activeScreen === 0;
        ctx.strokeStyle = dark
          ? "rgba(245, 239, 230, 0.72)"
          : "rgba(20, 20, 22, 0.72)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const x = startX + (i / (N - 1)) * span;
          const y = wireY + yPts[i];
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Draw little red bird perched on wire (desktop)
        if (w > 900) {
          const by =
            wireY +
            yPts[birdIdx] -
            6 -
            Math.sin(birdHop * Math.PI) * 18;
          ctx.save();
          ctx.translate(birdX, by);
          ctx.fillStyle = "#d62828";
          // Body
          ctx.beginPath();
          ctx.ellipse(0, 0, 8.5, 6, -0.2, 0, Math.PI * 2);
          ctx.fill();
          // Head
          ctx.beginPath();
          ctx.arc(6, -5, 4.8, 0, Math.PI * 2);
          ctx.fill();
          // Beak
          ctx.fillStyle = "#f4a261";
          ctx.beginPath();
          ctx.moveTo(10, -6);
          ctx.lineTo(15, -4);
          ctx.lineTo(10, -2.5);
          ctx.closePath();
          ctx.fill();
          // Tail
          ctx.fillStyle = "#9b1c1c";
          ctx.beginPath();
          ctx.moveTo(-6, 1);
          ctx.lineTo(-14, -4);
          ctx.lineTo(-11, 3);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        if (energy < 0.02) {
          // Settle into rest
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      unsub();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <>
      <nav
        ref={navRef}
        className={`wire-nav ${isDark ? "is-dark" : "is-light"}`}
        aria-label="Primary sections"
      >
        <canvas ref={canvasRef} className="wire-nav-canvas" aria-hidden="true" />
        <div className="wire-nav-inner">
          <button
            id="roost-nav-logo"
            type="button"
            className="wire-logo-btn"
            onClick={() => onSelectScreen(0)}
            aria-label="Shoe Kadai home"
          >
            <svg viewBox="0 0 92 42" width="82" height="38" fill="none">
              <path
                d="M6 31 L12 8 L34 5 Q52 17 82 22 Q86 27 83 31 Z"
                stroke="currentColor"
                strokeWidth="2.4"
                fill="none"
              />
              <path
                d="M5 32 Q44 37 84 31 L84 36 Q44 41 5 36 Z"
                fill="currentColor"
              />
              <text
                x="41"
                y="24"
                textAnchor="middle"
                fill="currentColor"
                fontFamily="Impact, sans-serif"
                fontSize="9.2"
                letterSpacing="0.5"
              >
                SHOE KADAI
              </text>
            </svg>
          </button>

          <div className="wire-links">
            {SCREEN_NAMES.map((name, idx) => (
              <button
                key={name}
                ref={(el) => {
                  linkRefs.current[idx] = el;
                }}
                type="button"
                className={`wire-link ${activeScreen === idx ? "is-active" : ""}`}
                onClick={() => onSelectScreen(idx)}
              >
                {name}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen(true)}
            >
              Menu
            </button>

            <button
              type="button"
              className="wire-bag-btn"
              onClick={() => roostStore.setBagOpen(true)}
              aria-label={`Shopping bag, ${bagCount} items`}
            >
              <svg
                viewBox="0 0 36 40"
                width="34"
                height="38"
                style={{ position: "absolute", inset: 0 }}
              >
                <path
                  d="M11 12 C11 5, 25 5, 25 12"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  fill="none"
                />
                <path
                  d="M5 12 L31 12 L33 36 L3 36 Z"
                  fill="currentColor"
                />
              </svg>
              <span
                className="wire-bag-count"
                style={{ color: isDark ? "#141416" : "#faf9f6" }}
              >
                {bagCount}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div className="mobile-menu-drawer" role="dialog" aria-modal="true">
          <button
            type="button"
            className="pill-btn pill-btn--outline"
            style={{ position: "absolute", top: 24, right: 24 }}
            onClick={() => setMenuOpen(false)}
          >
            Close
          </button>
          {SCREEN_NAMES.map((name, idx) => (
            <button
              key={name}
              type="button"
              className="drawer-item"
              onClick={() => {
                setMenuOpen(false);
                onSelectScreen(idx);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

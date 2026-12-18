"use client";

import { useEffect, useRef, useState } from "react";
import { roostStore } from "@/store/roostStore";

const WORKER_CODE = `
let canvas, ctx, w = 0, h = 0, dpr = 1;
let phase = 'intro'; // 'intro' | 'fly' | 'done'
let t = 0;
let flyT = 0;
let targetRect = { x: 40, y: 24, w: 82, h: 38 };

function drawShoeLogo(ctx, cx, cy, scale, bend, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Sole
  ctx.fillStyle = '#141416';
  ctx.beginPath();
  ctx.moveTo(-42, 12);
  ctx.quadraticCurveTo(0, 16 + bend * 6, 44, 10 - bend * 8);
  ctx.lineTo(44, 16 - bend * 8);
  ctx.quadraticCurveTo(0, 22 + bend * 6, -42, 18);
  ctx.closePath();
  ctx.fill();

  // Shoe outline + ROOST letters inside
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-40, 10);
  ctx.lineTo(-34, -14);
  ctx.lineTo(-10, -18);
  ctx.quadraticCurveTo(10, -4, 40, 2 - bend * 7);
  ctx.quadraticCurveTo(44, 8 - bend * 7, 42, 10 - bend * 7);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#141416';
  ctx.font = '900 10px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHOE KADAI', -4, -1);

  ctx.restore();
}

function frame() {
  if (!ctx) return;
  t += 1 / 60;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;

  if (phase === 'intro') {
    if (t < 0.35) {
      // Drop falling
      const p = t / 0.35;
      const y = (cy - 120) + p * 130;
      ctx.fillStyle = '#141416';
      ctx.beginPath();
      ctx.arc(cx, y, 7 * (1 - p * 0.2), 0, Math.PI * 2);
      ctx.fill();
    } else if (t < 0.7) {
      // Splash into sole
      const p = (t - 0.35) / 0.35;
      const sw = p * 90;
      ctx.fillStyle = '#141416';
      ctx.fillRect(cx - sw / 2, cy + 12, sw, 6);
    } else if (t < 1.25) {
      // Build shoe logo + take one step
      const p = (t - 0.7) / 0.55;
      const bend = Math.sin(p * Math.PI) * 0.8;
      drawShoeLogo(ctx, cx, cy, 1.9, bend, -bend * 0.08);
    } else {
      phase = 'fly';
    }
  } else if (phase === 'fly') {
    flyT = Math.min(1, flyT + 1 / 32);
    const ease = 1 - Math.pow(1 - flyT, 3);
    const tx = targetRect.x + targetRect.w / 2;
    const ty = targetRect.y + targetRect.h / 2;
    const x = cx + (tx - cx) * ease;
    const y = cy + (ty - cy) * ease - Math.sin(flyT * Math.PI) * 60;
    const sc = 1.9 + (1.0 - 1.9) * ease;
    const rot = -flyT * Math.PI * 2;
    drawShoeLogo(ctx, x, y, sc, 0, rot);

    if (flyT >= 1) {
      phase = 'done';
      self.postMessage({ type: 'done' });
      return;
    }
  }

  requestAnimationFrame(frame);
}

self.onmessage = (e) => {
  const d = e.data;
  if (d.type === 'init') {
    canvas = d.canvas;
    w = d.w;
    h = d.h;
    dpr = d.dpr || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    requestAnimationFrame(frame);
  } else if (d.type === 'target') {
    targetRect = d.rect;
  }
};
`;

export default function Preloader() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("roost-seen-intro") === "1";

    if (reduced || seen) {
      roostStore.setPreloaderDone(true);
      setVisible(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const finish = () => {
      sessionStorage.setItem("roost-seen-intro", "1");
      roostStore.setPreloaderDone(true);
      setFading(true);
      window.setTimeout(() => setVisible(false), 320);
    };

    const navLogo = document.getElementById("roost-nav-logo");
    const rect = navLogo?.getBoundingClientRect() ?? {
      x: 24,
      y: 18,
      width: 82,
      height: 38,
    };

    // Use OffscreenCanvas in a Web Worker when supported
    if ("transferControlToOffscreen" in canvas) {
      const blob = new Blob([WORKER_CODE], { type: "application/javascript" });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      const offscreen = canvas.transferControlToOffscreen();

      worker.postMessage(
        {
          type: "init",
          canvas: offscreen,
          w: window.innerWidth,
          h: window.innerHeight,
          dpr: Math.min(window.devicePixelRatio || 1, 2),
        },
        [offscreen]
      );
      worker.postMessage({
        type: "target",
        rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
      });

      worker.onmessage = (e) => {
        if (e.data?.type === "done") finish();
      };

      const safety = window.setTimeout(finish, 2600);
      return () => {
        window.clearTimeout(safety);
        worker.terminate();
        URL.revokeObjectURL(url);
      };
    }

    // Fallback timer
    const timer = window.setTimeout(finish, 1100);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="preloader-sheet"
      style={{
        opacity: fading ? 0 : 1,
        transition: "opacity 0.3s ease",
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="preloader-canvas" />
    </div>
  );
}

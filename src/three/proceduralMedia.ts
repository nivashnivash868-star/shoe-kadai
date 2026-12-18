import * as THREE from "three";
import type { PortraitSpec } from "@/data/portraits";
import type { StoryItem } from "@/data/stories";

export interface BirdFilm {
  texture: THREE.CanvasTexture;
  update: (time: number) => void;
}

/**
 * Creates a live animated bird "film" CanvasTexture for Portraits.
 */
export function createBirdFilm(spec: PortraitSpec): BirdFilm {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  let lastDraw = -1;

  const update = (time: number) => {
    // 24fps film cadence
    if (time - lastDraw < 1 / 24) return;
    lastDraw = time;

    const grad = ctx.createLinearGradient(0, 0, 0, 384);
    grad.addColorStop(0, spec.bgGradient[0]);
    grad.addColorStop(1, spec.bgGradient[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);

    // Soft moving atmosphere circles
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    for (let i = 0; i < 4; i++) {
      const cx = ((time * 18 + i * 140) % 620) - 55;
      const cy = 80 + i * 65 + Math.sin(time + i) * 12;
      ctx.beginPath();
      ctx.arc(cx, cy, 42 + i * 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Branch / perch
    ctx.strokeStyle = "rgba(15,15,18,0.65)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(40, 310);
    ctx.quadraticCurveTo(260, 275, 480, 295);
    ctx.stroke();

    // Animated bird silhouette + accent plumage
    const bob = Math.sin(time * 2.4) * 5;
    const wing = Math.sin(time * 5.2) * 0.25;
    const headTurn = Math.sin(time * 1.3) * 6;

    ctx.save();
    ctx.translate(256, 215 + bob);

    // Tail
    ctx.fillStyle = "#16161a";
    ctx.beginPath();
    ctx.moveTo(-28, 12);
    ctx.lineTo(-96, 56);
    ctx.lineTo(-76, 68);
    ctx.lineTo(-14, 24);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = spec.accentColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 30, -0.22, 0, Math.PI * 2);
    ctx.fill();

    // Wing flap
    ctx.save();
    ctx.rotate(wing);
    ctx.fillStyle = "rgba(20,20,24,0.55)";
    ctx.beginPath();
    ctx.ellipse(-10, -4, 34, 17, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Head & Beak
    ctx.fillStyle = spec.accentColor;
    ctx.beginPath();
    ctx.arc(34 + headTurn * 0.4, -30, 21, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(41 + headTurn * 0.4, -34, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(42 + headTurn * 0.4, -34, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = "#f7d794";
    ctx.beginPath();
    ctx.moveTo(52 + headTurn * 0.4, -34);
    ctx.lineTo(74 + headTurn * 0.4, -27);
    ctx.lineTo(52 + headTurn * 0.4, -21);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Subtle film vignette + scanline grain
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(0, (Math.floor(time * 60) * 19) % 384, 512, 2);

    tex.needsUpdate = true;
  };

  update(0);
  return { texture: tex, update };
}

/**
 * Creates a crisp editorial polaroid CanvasTexture for each Story card.
 */
export function createStoryPhotoTexture(story: StoryItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  // Photo border
  ctx.fillStyle = "#faf8f4";
  ctx.fillRect(0, 0, 512, 640);

  // Inner frame
  const grad = ctx.createLinearGradient(32, 32, 480, 500);
  grad.addColorStop(0, story.boxColor);
  grad.addColorStop(1, "#18181b");
  ctx.fillStyle = grad;
  ctx.fillRect(32, 32, 448, 468);

  // Stylized photographic subject
  ctx.save();
  ctx.translate(256, 266);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.arc(0, 0, 140, 0, Math.PI * 2);
  ctx.fill();

  // Simple shoe silhouette in the photo
  ctx.fillStyle = "#faf8f4";
  ctx.beginPath();
  ctx.moveTo(-110, 48);
  ctx.lineTo(115, 48);
  ctx.quadraticCurveTo(125, 10, 65, -4);
  ctx.lineTo(0, -56);
  ctx.lineTo(-92, -48);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = story.boxColor;
  ctx.fillRect(-110, 48, 225, 20);
  ctx.restore();

  // Caption on photo margin
  ctx.fillStyle = "#18181b";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(story.title.toUpperCase(), 256, 558);

  ctx.fillStyle = "#5a5a60";
  ctx.font = "17px sans-serif";
  ctx.fillText(story.caption, 256, 594);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a repeating rim label texture for circular shoe plates (e.g., "CARDINAL ₹15,999").
 */
export function createPlateRimTexture(
  label: string,
  bgHex: string,
  textHex = "#141416"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 1024, 96);

  ctx.fillStyle = textHex;
  ctx.font = "bold 36px sans-serif";
  ctx.textBaseline = "middle";
  const text = `${label.toUpperCase()}   ·   `;
  for (let x = 20; x < 1024; x += 280) {
    ctx.fillText(text, x, 50);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import Lenis from "lenis";
import gsap from "gsap";
import { SHOES } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { getStudioEnvMap, addStudioLights } from "@/three/studioEnv";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { createPickRoom } from "@/three/rooms/PickRoom";
import { createLookRoom } from "@/three/rooms/LookRoom";
import { createLineRoom } from "@/three/rooms/LineRoom";
import { createWalkRoom } from "@/three/rooms/WalkRoom";
import { createBallRoom } from "@/three/rooms/BallRoom";
import { createPortraitsRoom } from "@/three/rooms/PortraitsRoom";
import { createStoriesRoom } from "@/three/rooms/StoriesRoom";
import { createNestRoom } from "@/three/rooms/NestRoom";
import { createPackingOverlay } from "@/three/PackingOverlay3D";
import type { RoomModule } from "@/three/rooms/types";

export interface RoostCanvasHandle {
  scrollToScreen: (idx: number) => void;
}

export default function RoostCanvas({
  onReady,
}: {
  onReady: (handle: RoostCanvasHandle) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setScissorTest(true);
    renderer.autoClear = false;

    const envMap = getStudioEnvMap(renderer);
    const ctx = { renderer, envMap };

    // Build Pick first so first paint is immediate, then queue remaining rooms
    const rooms: (RoomModule | null)[] = new Array(8).fill(null);
    rooms[0] = createPickRoom(ctx);

    const roomFactories: (() => RoomModule)[] = [
      () => createPickRoom(ctx),
      () => createLookRoom(ctx),
      () => createLineRoom(ctx),
      () => createWalkRoom(ctx),
      () => createBallRoom(ctx),
      () => createPortraitsRoom(ctx),
      () => createStoriesRoom(ctx),
      () => createNestRoom(ctx),
    ];

    // Background-build remaining rooms one per idle frame (pseudocode 15)
    let buildIdx = 1;
    let idleTimer: number | null = null;
    const buildNextRoom = () => {
      if (buildIdx >= 8) return;
      if (!rooms[buildIdx]) {
        const mod = roomFactories[buildIdx]();
        mod.resize(window.innerWidth, window.innerHeight);
        rooms[buildIdx] = mod;
      }
      buildIdx++;
      if (buildIdx < 8) {
        idleTimer = window.setTimeout(buildNextRoom, 45);
      }
    };
    idleTimer = window.setTimeout(buildNextRoom, 120);

    // Flight shoe scene (travels across Pick -> Look -> Line, pseudocode 6)
    const flightScene = new THREE.Scene();
    flightScene.environment = envMap;
    addStudioLights(flightScene);
    const flightCam = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      30
    );
    flightCam.position.set(0, 0.4, 3.6);
    flightCam.lookAt(0, 0.15, 0);

    let flightShoeIdx = roostStore.getState().selectedShoeIndex;
    let flightShoe: ShoeRig = buildShoeRig(SHOES[flightShoeIdx], "full");
    flightScene.add(flightShoe.root);

    // Packing overlay
    const packingOverlay = createPackingOverlay(envMap);

    // Lenis smooth scroll driven by GSAP ticker
    const lenis = new Lenis({
      duration: 0.75,
      smoothWheel: true,
      wheelMultiplier: 1.2,
      touchMultiplier: 1.5,
    });

    const getSections = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>("[data-screen-index]")
      );

    const scrollToScreen = (idx: number) => {
      const secs = getSections();
      const target = secs[idx];
      if (!target) return;
      lenis.scrollTo(target, { duration: 1.0 });
    };
    onReady({ scrollToScreen });

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      flightCam.aspect = w / Math.max(1, h);
      flightCam.updateProjectionMatrix();
      packingOverlay.resize(w, h);
      rooms.forEach((r) => r?.resize(w, h));
    };
    resize();
    window.addEventListener("resize", resize);

    // Pointer forwarding to the active room
    let activePointerRoom: RoomModule | null = null;
    const toNdc = (e: PointerEvent) => ({
      x: (e.clientX / window.innerWidth) * 2 - 1,
      y: -(e.clientY / window.innerHeight) * 2 + 1,
    });

    const handlePointerDown = (e: PointerEvent) => {
      const activeIdx = roostStore.getState().activeScreen;
      const r = rooms[activeIdx];
      if (!r?.onPointerDown) return;
      const { x, y } = toNdc(e);
      if (r.onPointerDown(x, y)) {
        activePointerRoom = r;
      }
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (!activePointerRoom?.onPointerMove) return;
      const { x, y } = toNdc(e);
      activePointerRoom.onPointerMove(x, y);
    };
    const handlePointerUp = () => {
      activePointerRoom?.onPointerUp?.();
      activePointerRoom = null;
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    // Compute continuous scroll progress (0..7) and sticky localProgress (0..1)
    const computeScrollMetrics = () => {
      const secs = getSections();
      if (secs.length === 0) {
        return { p: 0, active: 0, locals: new Array(8).fill(0) };
      }
      const vh = window.innerHeight || 1;
      const sy = window.scrollY;
      const locals = new Array(8).fill(0);
      let p = 0;
      let active = 0;

      for (let i = 0; i < secs.length; i++) {
        const el = secs[i];
        const top = el.offsetTop;
        const height = el.offsetHeight;
        const scrollable = Math.max(1, height - vh);
        const isLast = i === secs.length - 1;

        if (sy >= top && (sy < top + height || isLast)) {
          active = i;
          if (isLast || sy <= top + scrollable) {
            locals[i] = isLast ? 0 : (sy - top) / scrollable;
            p = i;
          } else {
            locals[i] = 1;
            const transitionFrac = (sy - (top + scrollable)) / vh;
            p = i + Math.min(1, Math.max(0, transitionFrac));
          }
          break;
        } else if (sy >= top + height) {
          locals[i] = 1;
          p = Math.min(7, i + 1);
          active = Math.min(7, i + 1);
        }
      }
      return { p, active, locals };
    };

    let lastTime = performance.now() / 1000;
    const tick = () => {
      const nowMs = performance.now();
      lenis.raf(nowMs);
      const time = nowMs / 1000;
      const dt = Math.min(0.05, Math.max(0.001, time - lastTime));
      lastTime = time;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const { p, active, locals } = computeScrollMetrics();
      roostStore.setScrollState(p, active);

      // Ensure visible/next rooms are built immediately if user jumped fast
      const baseIdx = Math.floor(p);
      const nextIdx = Math.min(7, baseIdx + 1);
      [baseIdx, nextIdx].forEach((idx) => {
        if (!rooms[idx] && roomFactories[idx]) {
          const mod = roomFactories[idx]();
          mod.resize(w, h);
          rooms[idx] = mod;
        }
      });

      renderer.setScissor(0, 0, w, h);
      renderer.setViewport(0, 0, w, h);
      renderer.clear();

      // Draw the 1 or 2 rooms in view, each in its own vertical scissor strip
      const frac = p - baseIdx;
      const visibleIndices = frac > 0.002 && baseIdx !== nextIdx ? [baseIdx, nextIdx] : [baseIdx];

      for (const idx of visibleIndices) {
        const room = rooms[idx];
        if (!room) continue;
        const q = p - idx; // 0 when aligned, >0 scrolling past, <0 incoming below

        const yBottom = Math.round(q * h);
        const stripTop = Math.min(h, Math.max(0, yBottom + h));
        const stripBottom = Math.max(0, Math.min(h, yBottom));
        const stripH = stripTop - stripBottom;
        if (stripH <= 1) continue;

        room.update(dt, q, locals[idx], time);
        renderer.setScissor(0, stripBottom, w, stripH);
        renderer.setViewport(0, yBottom, w, h);
        renderer.clearDepth();
        renderer.render(room.scene, room.camera);
      }

      // Flight shoe across Pick -> Look -> Line
      const inFirstFlight = p > 0.04 && p < 0.96;
      const inSecondFlight = p > 1.04 && p < 1.96;
      if (inFirstFlight || inSecondFlight) {
        const selIdx = roostStore.getState().selectedShoeIndex;
        if (selIdx !== flightShoeIdx) {
          flightScene.remove(flightShoe.root);
          flightShoeIdx = selIdx;
          flightShoe = buildShoeRig(SHOES[flightShoeIdx], "full");
          flightScene.add(flightShoe.root);
        }

        const isFirstLeg = p <= 1;
        const f = isFirstLeg ? (p - 0.04) / 0.92 : (p - 1.04) / 0.92;
        const startPos = isFirstLeg
          ? new THREE.Vector3(0.38, 0.04, 0.15)
          : new THREE.Vector3(0, -0.22, 0);
        const endPos = isFirstLeg
          ? new THREE.Vector3(0, -0.22, 0)
          : new THREE.Vector3(0, -0.15, 0.55);

        flightShoe.root.position.lerpVectors(startPos, endPos, f);
        flightShoe.root.scale.setScalar(
          isFirstLeg
            ? THREE.MathUtils.lerp(1.38, 1.0, f)
            : THREE.MathUtils.lerp(1.0, 1.08, f)
        );
        flightShoe.root.rotation.set(
          0.05,
          -0.25 + f * Math.PI * 2,
          isFirstLeg ? THREE.MathUtils.lerp(0.14, 0, f) : 0
        );
        const lookExp = roostStore.getState().lookExploded ? 1 : 0;
        flightShoe.setExplode(
          isFirstLeg
            ? THREE.MathUtils.lerp(0, lookExp, Math.max(0, (f - 0.35) / 0.65))
            : THREE.MathUtils.lerp(lookExp, 0, f)
        );

        renderer.setScissor(0, 0, w, h);
        renderer.setViewport(0, 0, w, h);
        renderer.clearDepth();
        renderer.render(flightScene, flightCam);
      }

      // Packing 3D box overlay
      if (packingOverlay.update(dt)) {
        renderer.setScissor(0, 0, w, h);
        renderer.setViewport(0, 0, w, h);
        renderer.clearDepth();
        renderer.render(packingOverlay.scene, packingOverlay.camera);
      }
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      renderer.dispose();
    };
  }, [onReady]);

  return <canvas ref={canvasRef} className="roost-canvas" aria-hidden="true" />;
}

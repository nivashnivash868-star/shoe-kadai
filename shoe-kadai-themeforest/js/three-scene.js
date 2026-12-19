/* ==========================================================================
   Shoe Kadai — ThemeForest UI Kit: Standalone Three.js 3D Canvas & Rooms
   ========================================================================== */

import * as THREE from "three";
import { SHOES } from "./data.js";
import { store } from "./store.js";

function buildProceduralShoe(spec) {
  const root = new THREE.Group();
  const upperMat = new THREE.MeshStandardMaterial({ color: spec.colors.main, roughness: 0.45 });
  const soleMat = new THREE.MeshStandardMaterial({ color: spec.colors.sole, roughness: 0.6 });
  const collarMat = new THREE.MeshStandardMaterial({ color: spec.colors.collar, roughness: 0.65 });

  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 0.3), soleMat);
  sole.position.y = 0.045;
  sole.castShadow = true;

  const upperGroup = new THREE.Group();
  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 14), upperMat);
  toe.scale.set(1.85, 0.64, 0.96);
  toe.position.set(0.22, 0.14, 0);
  toe.castShadow = true;

  const h = spec.cut === "boot" ? 0.44 : spec.cut === "high" ? 0.38 : 0.22;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.155, h, 20), upperMat);
  shaft.scale.set(1.35, 1, 0.82);
  shaft.position.set(-0.22, 0.12 + h / 2, 0);
  shaft.rotation.z = 0.08;
  shaft.castShadow = true;

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.032, 10, 20), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(1.38, 1, 0.82);
  collar.position.set(-0.22, 0.12 + h, 0);

  upperGroup.add(toe, shaft, collar);
  root.add(sole, upperGroup);

  return {
    root,
    setExplode(t) {
      upperGroup.position.y = t * 0.42;
    }
  };
}

export function initThreeScene() {
  const canvas = document.getElementById("sk-canvas");
  if (!canvas) return { scrollToScreen: () => {} };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.setScissorTest(true);
  renderer.autoClear = false;

  const sections = Array.from(document.querySelectorAll("[data-screen-index]"));
  const scrollToScreen = (idx) => {
    const el = sections[idx];
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  // Create lightweight 3D scenes for all 8 screens
  const rooms = sections.map((_, idx) => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(idx === 0 ? SHOES[0].colors.room : "#faf9f6");
    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 30);
    camera.position.set(0, 0.45, 3.6);
    camera.lookAt(0, 0.15, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.7);
    key.position.set(2.5, 4.5, 3.5);
    key.castShadow = true;
    scene.add(key);

    const shoe = buildProceduralShoe(SHOES[0]);
    if (idx === 0) {
      shoe.root.position.set(0.35, 0.05, 0);
      shoe.root.scale.setScalar(1.3);
    } else if (idx === 1) {
      shoe.setExplode(1);
    }
    scene.add(shoe.root);

    return { scene, camera, shoe, idx };
  });

  let currentShoeIdx = 0;
  store.subscribe(() => {
    if (store.selectedShoeIndex !== currentShoeIdx) {
      currentShoeIdx = store.selectedShoeIndex;
      const spec = SHOES[currentShoeIdx];
      rooms.forEach((r) => {
        if (r.idx === 0) r.scene.background.set(spec.colors.room);
        r.scene.remove(r.shoe.root);
        r.shoe = buildProceduralShoe(spec);
        if (r.idx === 0) {
          r.shoe.root.position.set(0.35, 0.05, 0);
          r.shoe.root.scale.setScalar(1.3);
        }
        r.scene.add(r.shoe.root);
      });
    }
  });

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    rooms.forEach((r) => {
      r.camera.aspect = w / Math.max(1, h);
      r.camera.updateProjectionMatrix();
    });
  };
  window.addEventListener("resize", resize);

  function computeScroll() {
    const vh = window.innerHeight || 1;
    const sy = window.scrollY;
    let p = 0;
    let active = 0;
    for (let i = 0; i < sections.length; i++) {
      const el = sections[i];
      const top = el.offsetTop;
      const height = el.offsetHeight;
      const scrollable = Math.max(1, height - vh);
      const isLast = i === sections.length - 1;
      if (sy >= top && (sy < top + height || isLast)) {
        active = i;
        if (isLast || sy <= top + scrollable) p = i;
        else p = i + Math.min(1, Math.max(0, (sy - (top + scrollable)) / vh));
        break;
      } else if (sy >= top + height) {
        p = Math.min(7, i + 1);
        active = p;
      }
    }
    return { p, active };
  }

  function animate(nowMs) {
    const t = nowMs / 1000;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const { p, active } = computeScroll();
    store.setScrollState(p, active);

    renderer.setScissor(0, 0, w, h);
    renderer.setViewport(0, 0, w, h);
    renderer.clear();

    const base = Math.floor(p);
    const next = Math.min(7, base + 1);
    const indices = p - base > 0.002 && base !== next ? [base, next] : [base];

    for (const idx of indices) {
      const r = rooms[idx];
      const q = p - idx;
      const yBottom = Math.round(q * h);
      const stripTop = Math.min(h, Math.max(0, yBottom + h));
      const stripBottom = Math.max(0, Math.min(h, yBottom));
      const stripH = stripTop - stripBottom;
      if (stripH <= 1) continue;

      r.shoe.root.rotation.y = -0.3 + Math.sin(t * 0.8 + idx) * 0.15;
      if (idx === 1) r.shoe.setExplode(store.lookExploded ? 1 : 0);

      renderer.setScissor(0, stripBottom, w, stripH);
      renderer.setViewport(0, yBottom, w, h);
      renderer.clearDepth();
      renderer.render(r.scene, r.camera);
    }

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  return { scrollToScreen };
}

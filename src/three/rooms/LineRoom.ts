import * as THREE from "three";
import { SHOES } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { createPlateRimTexture } from "@/three/proceduralMedia";
import { addStudioLights } from "@/three/studioEnv";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

function createLetterMesh(char: string, colorHex: string): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 256, 512);

  // Clean stencil/block letter face
  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = 256;
  faceCanvas.height = 512;
  const fctx = faceCanvas.getContext("2d")!;
  fctx.clearRect(0, 0, 256, 512);
  fctx.fillStyle = colorHex;
  fctx.font = "900 410px Impact, Arial Narrow, sans-serif";
  fctx.textAlign = "center";
  fctx.textBaseline = "middle";
  fctx.fillText(char.toUpperCase(), 128, 275);

  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshStandardMaterial({
    map: faceTex,
    transparent: true,
    alphaTest: 0.2,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.35, 0.12), [
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 }),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 }),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 }),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 }),
    mat,
    mat,
  ]);
  // Make box sides transparent outside letter by using a plane with thickness illusion
  const letterPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.4), mat);
  letterPlane.castShadow = true;
  mesh.visible = false;
  return letterPlane;
}

export function createLineRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  const bg = new THREE.Color(0xfaf9f6);
  scene.background = bg;
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 40);
  camera.position.set(0, 0.52, 3.6);
  camera.lookAt(0, 0.2, 0);

  addStudioLights(scene);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 14),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  scene.add(floor);

  // Bent rail curve
  const railCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.5, 0.12, -1.6),
    new THREE.Vector3(-2.1, -0.08, -0.55),
    new THREE.Vector3(0, -0.18, 0.55),
    new THREE.Vector3(2.1, -0.04, -0.55),
    new THREE.Vector3(4.5, 0.22, -1.6),
  ]);
  const railGeo = new THREE.TubeGeometry(railCurve, 64, 0.022, 8, false);
  const railMesh = new THREE.Mesh(
    railGeo,
    new THREE.MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.35 })
  );
  scene.add(railMesh);

  // Build all 13 shoes on plates
  interface RailItem {
    group: THREE.Group;
    rig: ShoeRig;
    hop: number;
  }
  const items: RailItem[] = SHOES.map((spec) => {
    const group = new THREE.Group();
    const rimTex = createPlateRimTexture(
      `${spec.name} ${spec.priceFormatted}`,
      spec.colors.plate,
      "#141416"
    );
    const topMat = new THREE.MeshStandardMaterial({
      color: spec.colors.plate,
      roughness: 0.4,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      map: rimTex,
      roughness: 0.45,
    });
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.58, 0.06, 48),
      [rimMat, topMat, topMat]
    );
    plate.receiveShadow = true;
    plate.castShadow = true;
    group.add(plate);

    const rig = buildShoeRig(spec, "full");
    rig.root.position.y = 0.03;
    rig.root.scale.setScalar(0.92);
    group.add(rig.root);

    scene.add(group);
    return { group, rig, hop: 0 };
  });

  // Giant name letters behind the front shoe
  const lettersGroup = new THREE.Group();
  lettersGroup.position.set(0, 0.42, -0.9);
  scene.add(lettersGroup);

  let letterMeshes: THREE.Mesh[] = [];
  let currentWordIdx = -1;
  let letterFallProgress = 0;

  const rebuildLetters = (idx: number) => {
    for (const m of letterMeshes) lettersGroup.remove(m);
    const spec = SHOES[idx];
    const chars = spec.name.split("");
    const spacing = Math.min(0.62, 4.4 / Math.max(4, chars.length));
    const startX = -((chars.length - 1) * spacing) / 2;

    letterMeshes = chars.map((ch, i) => {
      const m = createLetterMesh(ch, spec.colors.headline);
      m.position.set(startX + i * spacing, 0, 0);
      m.scale.setScalar(Math.min(1, 5.5 / Math.max(5, chars.length)));
      lettersGroup.add(m);
      return m;
    });
    currentWordIdx = idx;
    letterFallProgress = 0;
  };
  rebuildLetters(roostStore.getState().selectedShoeIndex);

  // Loose drifting feathers
  const featherGroup = new THREE.Group();
  scene.add(featherGroup);
  const feathers: { mesh: THREE.Mesh; speed: number; phase: number }[] = [];
  const fGeo = new THREE.PlaneGeometry(0.14, 0.045);
  for (let i = 0; i < 8; i++) {
    const fMat = new THREE.MeshBasicMaterial({
      color: SHOES[i % SHOES.length].colors.plate,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const m = new THREE.Mesh(fGeo, fMat);
    m.position.set((Math.random() - 0.5) * 5, 0.2 + Math.random() * 1.2, -0.3);
    featherGroup.add(m);
    feathers.push({ mesh: m, speed: 0.3 + Math.random() * 0.4, phase: Math.random() * 6 });
  }

  let railPos = roostStore.getState().selectedShoeIndex;
  let railVel = 0;
  let dragging = false;
  let lastDragX = 0;
  let landingBump = 0;

  const onPointerDown = (ndcX: number) => {
    dragging = true;
    lastDragX = ndcX;
    railVel = 0;
    return true;
  };
  const onPointerMove = (ndcX: number) => {
    if (!dragging) return;
    const dx = ndcX - lastDragX;
    lastDragX = ndcX;
    railPos -= dx * 11.0;
    railVel = -dx * 36;
  };
  const onPointerUp = () => {
    dragging = false;
    const fling = THREE.MathUtils.clamp(railVel * 0.12, -1.5, 1.5);
    const snapped = Math.round(railPos + fling);
    const wrapped = ((snapped % SHOES.length) + SHOES.length) % SHOES.length;
    roostStore.setSelectedShoe(wrapped);
  };

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    camera.position.z = w < h ? 4.8 : 3.6;
  };

  const update = (dt: number, _q: number, _lp: number, time: number) => {
    const targetIdx = roostStore.getState().selectedShoeIndex;

    if (!dragging) {
      // Shortest circular distance
      let diff = targetIdx - (railPos % SHOES.length);
      if (diff > SHOES.length / 2) diff -= SHOES.length;
      if (diff < -SHOES.length / 2) diff += SHOES.length;
      railPos += diff * Math.min(1, dt * 6.5);
      railVel *= Math.pow(0.05, dt);
    }

    const nearest = ((Math.round(railPos) % SHOES.length) + SHOES.length) % SHOES.length;
    if (nearest !== currentWordIdx && Math.abs(railVel) < 2.2) {
      rebuildLetters(nearest);
      landingBump = 1.0;
    }

    landingBump = Math.max(0, landingBump - dt * 2.5);
    letterFallProgress = Math.min(1, letterFallProgress + dt * 3.2);

    // Subtle room tint from active shoe
    const targetTint = new THREE.Color(0xfaf9f6).lerp(
      new THREE.Color(SHOES[nearest].colors.plate),
      0.08
    );
    bg.lerp(targetTint, Math.min(1, dt * 4));

    // Animate letters standing up
    letterMeshes.forEach((m, i) => {
      const delay = i * 0.08;
      const t = Math.max(0, Math.min(1, (letterFallProgress - delay) * 2.2));
      const ease = 1 - Math.pow(1 - t, 3);
      m.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, 0, ease);
      m.position.y = THREE.MathUtils.lerp(-0.4, 0, ease);
    });

    // Place each shoe along the rail curve
    const N = SHOES.length;
    items.forEach((item, i) => {
      let u = i - (railPos % N);
      if (u > N / 2) u -= N;
      if (u < -N / 2) u += N;

      const tNorm = THREE.MathUtils.clamp(0.5 + u * 0.14, 0.02, 0.98);
      const pos = railCurve.getPointAt(tNorm);

      // Hop + spin when near front
      const frontProximity = Math.max(0, 1 - Math.abs(u) * 1.4);
      const hopY =
        Math.sin(frontProximity * Math.PI) * 0.16 +
        Math.sin(landingBump * Math.PI) * 0.04 * (1 - frontProximity);

      item.group.position.set(pos.x, pos.y + hopY, pos.z);
      const s = THREE.MathUtils.lerp(0.66, 1.18, frontProximity);
      item.group.scale.setScalar(s);
      item.rig.root.rotation.y =
        -0.25 + frontProximity * 0.25 + Math.sin(time * 0.6 + i) * 0.04;
      const inFlightFromLook = _q < -0.04 && _q > -0.96 && i === targetIdx;
      item.group.visible = Math.abs(u) <= 3.6 && !inFlightFromLook;
    });

    // Drifting feathers
    feathers.forEach((f) => {
      f.mesh.position.x += Math.sin(time * f.speed + f.phase) * dt * 0.35 + railVel * dt * 0.02;
      f.mesh.position.y += Math.cos(time * 0.9 + f.phase) * dt * 0.12;
      f.mesh.rotation.z = Math.sin(time * 1.4 + f.phase) * 0.6;
      if (f.mesh.position.x > 3) f.mesh.position.x = -3;
      if (f.mesh.position.x < -3) f.mesh.position.x = 3;
    });
  };

  return {
    id: 2,
    name: "Line",
    scene,
    camera,
    update,
    resize,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

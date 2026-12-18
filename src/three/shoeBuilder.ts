import * as THREE from "three";
import type { ShoeSpec } from "@/data/shoes";
import { getLeatherGrainTexture } from "@/three/studioEnv";

export interface ShoeRig {
  root: THREE.Group;
  upperGroup: THREE.Group;
  sockGroup: THREE.Group;
  footbedGroup: THREE.Group;
  springsGroup: THREE.Group;
  soleGroup: THREE.Group;
  toePivot: THREE.Group;
  spec: ShoeSpec;
  setExplode: (t: number) => void;
  setWalkBend: (heelLift: number, toeBend: number) => void;
  getCollisionPoints: () => Float32Array;
}

const upperTexCache = new Map<string, THREE.CanvasTexture>();
let sockTexCache: THREE.CanvasTexture | null = null;

function createUpperTexture(spec: ShoeSpec): THREE.CanvasTexture {
  const cached = upperTexCache.get(spec.id);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = spec.colors.main;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle shading gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "rgba(255,255,255,0.12)");
  grad.addColorStop(0.55, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  if (spec.pattern === "stripes") {
    ctx.fillStyle = spec.colors.collar;
    for (let i = -4; i < 16; i++) {
      ctx.save();
      ctx.translate(i * 48, 0);
      ctx.rotate(0.32);
      ctx.fillRect(0, -100, 14, 720);
      ctx.restore();
    }
  } else if (spec.pattern === "split") {
    ctx.fillStyle = spec.colors.collar;
    ctx.fillRect(0, 0, 190, 512);
  } else if (spec.pattern === "brogue") {
    ctx.fillStyle = spec.colors.dark;
    for (let x = 28; x < 500; x += 24) {
      ctx.beginPath();
      ctx.arc(x, 340, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Double white/contrast stitching lines
  ctx.strokeStyle = "rgba(255,255,255,0.68)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(10, 310);
  ctx.lineTo(502, 310);
  ctx.moveTo(10, 322);
  ctx.lineTo(502, 322);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(180, 20);
  ctx.quadraticCurveTo(210, 220, 320, 310);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  upperTexCache.set(spec.id, tex);
  return tex;
}

function getSockTexture(): THREE.CanvasTexture {
  if (sockTexCache) return sockTexCache;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#b82525";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 2;
  for (let i = -256; i < 512; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  sockTexCache = tex;
  return tex;
}

/**
 * Shared 2D shoe footprint shape (1.0 unit long, centered at x=0, z=0).
 * Toe points +X, heel points -X.
 */
function createFootprintShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.46 * scale, 0);
  s.bezierCurveTo(
    -0.46 * scale,
    0.14 * scale,
    -0.3 * scale,
    0.16 * scale,
    -0.08 * scale,
    0.14 * scale
  );
  s.bezierCurveTo(
    0.14 * scale,
    0.13 * scale,
    0.34 * scale,
    0.16 * scale,
    0.47 * scale,
    0.06 * scale
  );
  s.bezierCurveTo(
    0.51 * scale,
    0.02 * scale,
    0.51 * scale,
    -0.04 * scale,
    0.46 * scale,
    -0.08 * scale
  );
  s.bezierCurveTo(
    0.32 * scale,
    -0.16 * scale,
    0.12 * scale,
    -0.13 * scale,
    -0.08 * scale,
    -0.14 * scale
  );
  s.bezierCurveTo(
    -0.3 * scale,
    -0.16 * scale,
    -0.46 * scale,
    -0.14 * scale,
    -0.46 * scale,
    0
  );
  return s;
}

function createExtrudedFootprint(
  scale: number,
  depth: number,
  bevel = 0.012
): THREE.ExtrudeGeometry {
  const shape = createFootprintShape(scale);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Builds a procedural 3D shoe normalized to 1.0 unit long, toe +X, sole at y=0.
 */
export function buildShoeRig(
  spec: ShoeSpec,
  lod: "full" | "light" = "full"
): ShoeRig {
  const root = new THREE.Group();
  const toePivot = new THREE.Group();
  root.add(toePivot);

  const upperGroup = new THREE.Group();
  const sockGroup = new THREE.Group();
  const footbedGroup = new THREE.Group();
  const springsGroup = new THREE.Group();
  const soleGroup = new THREE.Group();

  toePivot.add(soleGroup, springsGroup, footbedGroup, sockGroup, upperGroup);

  const grain = getLeatherGrainTexture();
  const upperTex = createUpperTexture(spec);

  const upperMat = new THREE.MeshStandardMaterial({
    map: upperTex,
    bumpMap: grain,
    bumpScale: lod === "full" ? 0.008 : 0.002,
    roughness: 0.46,
    metalness: 0.04,
  });

  const collarMat = new THREE.MeshStandardMaterial({
    color: spec.colors.collar,
    bumpMap: grain,
    bumpScale: 0.006,
    roughness: 0.65,
    metalness: 0.02,
  });

  const soleMat = new THREE.MeshStandardMaterial({
    color: spec.colors.sole,
    roughness: 0.58,
    metalness: 0.02,
  });

  const laceMat = new THREE.MeshStandardMaterial({
    color: spec.colors.lace,
    roughness: 0.72,
  });

  const ankleHeight =
    spec.cut === "boot" ? 0.48 : spec.cut === "high" ? 0.42 : 0.23;

  // --- 1. SOLE ---
  const soleHeight = spec.cut === "boot" ? 0.085 : 0.072;
  const soleGeo = createExtrudedFootprint(1.0, soleHeight, 0.008);
  const soleMesh = new THREE.Mesh(soleGeo, soleMat);
  soleMesh.position.y = soleHeight + 0.008;
  soleMesh.castShadow = true;
  soleMesh.receiveShadow = true;
  soleGroup.add(soleMesh);

  // Subtle welt stripe sitting cleanly on top of sole without z-fighting
  const weltGeo = createExtrudedFootprint(1.005, 0.008, 0.003);
  const weltMesh = new THREE.Mesh(
    weltGeo,
    new THREE.MeshStandardMaterial({ color: spec.colors.dark, roughness: 0.6 })
  );
  weltMesh.position.y = soleHeight + 0.022;
  soleGroup.add(weltMesh);

  // --- 2. SPRINGS (hidden inside assembled shoe, visible when exploded) ---
  const springPlateMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f2,
    roughness: 0.35,
  });
  const springTopPlate = new THREE.Mesh(
    createExtrudedFootprint(0.92, 0.01, 0.004),
    springPlateMat
  );
  springTopPlate.position.y = soleHeight + 0.056;
  springsGroup.add(springTopPlate);

  const springCoilMat = new THREE.MeshStandardMaterial({
    color: spec.colors.sun,
    roughness: 0.3,
    metalness: 0.15,
  });
  const coilCount = lod === "full" ? 16 : 6;
  const coilGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.034, 8);
  for (let i = 0; i < coilCount; i++) {
    const t = i / (coilCount - 1);
    const x = -0.36 + t * 0.74;
    const zOffset = (i % 2 === 0 ? 1 : -1) * 0.055;
    const coil = new THREE.Mesh(coilGeo, springCoilMat);
    coil.position.set(x, soleHeight + 0.032, zOffset);
    springsGroup.add(coil);
  }

  // --- 3. FOOTBED ---
  const footbedGeo = createExtrudedFootprint(0.9, 0.014, 0.005);
  const footbedMat = new THREE.MeshStandardMaterial({
    color: 0xf5f1e8,
    roughness: 0.75,
  });
  const footbedMesh = new THREE.Mesh(footbedGeo, footbedMat);
  footbedMesh.position.y = soleHeight + 0.038;
  footbedGroup.add(footbedMesh);

  // --- 4. SOCK ---
  const sockMat = new THREE.MeshStandardMaterial({
    map: getSockTexture(),
    color: spec.colors.main,
    roughness: 0.82,
  });
  const sockH = ankleHeight * 0.42;
  const sockBody = new THREE.Mesh(
    createExtrudedFootprint(0.84, sockH, 0.01),
    sockMat
  );
  sockBody.position.y = soleHeight + sockH + 0.025;
  sockGroup.add(sockBody);

  // --- 5. UPPER ---
  // Sleek low-profile mudguard base
  const vampGeo = createExtrudedFootprint(0.95, 0.018, 0.022);
  const vampMesh = new THREE.Mesh(vampGeo, upperMat);
  vampMesh.position.y = soleHeight + 0.042;
  vampMesh.castShadow = true;
  vampMesh.receiveShadow = true;
  upperGroup.add(vampMesh);

  // Sculpted forefoot & toe dome
  const toeCapGeo = new THREE.SphereGeometry(0.145, 24, 18);
  toeCapGeo.scale(1.85, 0.64, 0.96);
  const toeCap = new THREE.Mesh(toeCapGeo, upperMat);
  toeCap.position.set(0.22, soleHeight + 0.068, 0);
  toeCap.castShadow = true;
  upperGroup.add(toeCap);

  // Curved heel counter
  const heelGeo = new THREE.SphereGeometry(0.148, 22, 16);
  heelGeo.scale(1.15, 0.85, 0.92);
  const heelCounter = new THREE.Mesh(heelGeo, upperMat);
  heelCounter.position.set(-0.3, soleHeight + 0.11, 0);
  heelCounter.castShadow = true;
  upperGroup.add(heelCounter);

  // Midfoot bridge connecting vamp to shaft
  const bridgeGeo = new THREE.CylinderGeometry(0.125, 0.148, 0.22, 20);
  bridgeGeo.scale(1.28, 1, 0.86);
  const bridge = new THREE.Mesh(bridgeGeo, upperMat);
  bridge.position.set(-0.02, soleHeight + 0.135, 0);
  bridge.rotation.z = 0.54;
  bridge.castShadow = true;
  upperGroup.add(bridge);

  // Shaft / quarters (taller for boot & high-top)
  const shaftGeo = new THREE.CylinderGeometry(
    0.132,
    0.158,
    ankleHeight,
    24,
    1,
    false
  );
  shaftGeo.scale(1.38, 1, 0.82);
  const shaft = new THREE.Mesh(shaftGeo, upperMat);
  shaft.position.set(-0.22, soleHeight + ankleHeight * 0.5 + 0.04, 0);
  shaft.rotation.z = 0.08;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  upperGroup.add(shaft);

  // Padded collar
  if (spec.cut === "boot" || spec.cut === "high") {
    const collarGeo = new THREE.TorusGeometry(0.138, 0.036, 12, 24);
    collarGeo.rotateX(Math.PI / 2);
    collarGeo.scale(1.42, 1, 0.84);
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.set(-0.23, soleHeight + ankleHeight + 0.03, 0);
    collar.rotation.z = 0.08;
    collar.castShadow = true;
    upperGroup.add(collar);
  }

  // Tongue
  const tongueGeo = new THREE.BoxGeometry(0.06, ankleHeight * 0.85, 0.14);
  const tongue = new THREE.Mesh(tongueGeo, upperMat);
  tongue.position.set(-0.04, soleHeight + ankleHeight * 0.56, 0);
  tongue.rotation.z = 0.42;
  tongue.castShadow = true;
  upperGroup.add(tongue);

  // Jackdaw-style ankle strap
  if (spec.pattern === "strap") {
    const strapGeo = new THREE.CylinderGeometry(0.152, 0.152, 0.075, 20);
    strapGeo.scale(1.48, 1, 0.88);
    const strap = new THREE.Mesh(strapGeo, collarMat);
    strap.position.set(-0.22, soleHeight + ankleHeight * 0.72, 0);
    strap.rotation.z = 0.08;
    upperGroup.add(strap);
  }

  // Laces & Eyelets (full LOD only)
  if (lod === "full") {
    const laceCount = spec.cut === "low" ? 4 : 6;
    const eyeletMat = new THREE.MeshStandardMaterial({
      color: 0xd8d6cf,
      metalness: 0.65,
      roughness: 0.3,
    });
    const eyeletGeo = new THREE.TorusGeometry(0.012, 0.004, 8, 12);
    for (let i = 0; i < laceCount; i++) {
      const t = i / (laceCount - 1);
      const lx = 0.11 - t * 0.19;
      const ly = soleHeight + 0.13 + t * (ankleHeight * 0.68);
      const lz = 0.082 - t * 0.01;

      const eLeft = new THREE.Mesh(eyeletGeo, eyeletMat);
      eLeft.position.set(lx, ly, lz);
      upperGroup.add(eLeft);

      const eRight = new THREE.Mesh(eyeletGeo, eyeletMat);
      eRight.position.set(lx, ly, -lz);
      upperGroup.add(eRight);

      const barGeo = new THREE.CylinderGeometry(0.006, 0.006, lz * 2.1, 6);
      barGeo.rotateX(Math.PI / 2);
      const laceBar = new THREE.Mesh(barGeo, laceMat);
      laceBar.position.set(lx, ly + 0.004, 0);
      upperGroup.add(laceBar);
    }
  }

  // Initially assembled: hide internal layers slightly inside upper/sole
  const setExplode = (t: number) => {
    const clamped = Math.max(0, Math.min(1, t));
    soleGroup.position.y = 0;
    springsGroup.position.y = clamped * 0.11;
    footbedGroup.position.y = clamped * 0.24;
    sockGroup.position.y = clamped * 0.36;
    upperGroup.position.y = clamped * 0.62;

    // Slight visibility control so internal layers don't z-fight when closed
    springsGroup.visible = clamped > 0.03;
    footbedGroup.visible = clamped > 0.03;
    sockGroup.visible = clamped > 0.03;
  };
  setExplode(0);

  const setWalkBend = (heelLift: number, toeBend: number) => {
    toePivot.position.y = heelLift;
    toePivot.rotation.z = -toeBend;
  };

  const getCollisionPoints = () => {
    const pts: number[] = [];
    const h = soleHeight + ankleHeight;
    // Bounding-inspired convex hull sample points for fast Rapier physics
    const samples = [
      [-0.45, 0.02, -0.14],
      [-0.45, 0.02, 0.14],
      [0.48, 0.02, -0.11],
      [0.48, 0.02, 0.11],
      [0.05, 0.02, -0.15],
      [0.05, 0.02, 0.15],
      [-0.38, h, -0.12],
      [-0.38, h, 0.12],
      [-0.08, h * 0.9, -0.11],
      [-0.08, h * 0.9, 0.11],
      [0.24, 0.18, -0.11],
      [0.24, 0.18, 0.11],
      [0.46, 0.12, 0],
    ];
    for (const p of samples) pts.push(p[0], p[1], p[2]);
    return new Float32Array(pts);
  };

  return {
    root,
    upperGroup,
    sockGroup,
    footbedGroup,
    springsGroup,
    soleGroup,
    toePivot,
    spec,
    setExplode,
    setWalkBend,
    getCollisionPoints,
  };
}

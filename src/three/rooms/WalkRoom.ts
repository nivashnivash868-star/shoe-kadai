import * as THREE from "three";
import { SHOES } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { addStudioLights } from "@/three/studioEnv";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

interface WalkLetter {
  mesh: THREE.Mesh;
  uniforms: { uPaint: { value: number }; uColor: { value: THREE.Color } };
  x: number;
  rock: number;
}

function createWalkLetter(ch: string, x: number, shoeColor: string): WalkLetter {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 512);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 410px Impact, Arial Narrow, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(ch, 128, 270);

  const maskTex = new THREE.CanvasTexture(canvas);
  const uniforms = {
    uPaint: { value: 0 },
    uColor: { value: new THREE.Color(shoeColor) },
    uMask: { value: maskTex },
  };

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    alphaTest: 0.25,
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uPaint;
      uniform vec3 uColor;
      uniform sampler2D uMask;
      void main() {
        vec4 m = texture2D(uMask, vUv);
        if (m.a < 0.25) discard;
        float painted = step(vUv.y, uPaint);
        vec3 baseWhite = vec3(0.92, 0.91, 0.89);
        vec3 col = mix(baseWhite, uColor, painted);
        // Subtle 3D shading
        col *= 0.88 + 0.12 * vUv.y;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.32), mat);
  mesh.position.set(x, 0.34, -0.55);
  return { mesh, uniforms, x, rock: 0 };
}

export function createWalkRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfaf9f6);
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 30);
  camera.position.set(0, 0.45, 3.8);
  camera.lookAt(0, 0.18, 0);

  addStudioLights(scene);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.ShadowMaterial({ opacity: 0.15 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.32;
  floor.receiveShadow = true;
  scene.add(floor);

  // "WALK IT OFF" letters
  const phrase = "WALK IT OFF";
  const letters: WalkLetter[] = [];
  const spacing = 0.48;
  const startX = -((phrase.length - 1) * spacing) / 2;
  const initialColor = SHOES[roostStore.getState().selectedShoeIndex].colors.main;

  phrase.split("").forEach((ch, i) => {
    if (ch === " ") return;
    const wl = createWalkLetter(ch, startX + i * spacing, initialColor);
    scene.add(wl.mesh);
    letters.push(wl);
  });

  // Pair of shoes
  let currentIdx = roostStore.getState().selectedShoeIndex;
  let leftShoe: ShoeRig = buildShoeRig(SHOES[currentIdx], "full");
  let rightShoe: ShoeRig = buildShoeRig(SHOES[currentIdx], "full");
  leftShoe.root.scale.setScalar(0.9);
  rightShoe.root.scale.setScalar(0.9);
  scene.add(leftShoe.root, rightShoe.root);

  // Wet prints pool
  const printsGroup = new THREE.Group();
  scene.add(printsGroup);
  const printGeo = new THREE.PlaneGeometry(0.42, 0.18);
  printGeo.rotateX(-Math.PI / 2);

  const createPrintTexture = (colorHex: string) => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 64;
    const g = c.getContext("2d")!;
    g.fillStyle = colorHex;
    // Sole tread + little bird foot in the arch
    for (let x = 12; x < 116; x += 14) {
      g.fillRect(x, 14, 8, 36);
    }
    g.clearRect(48, 12, 32, 40);
    g.strokeStyle = colorHex;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(52, 32);
    g.lineTo(74, 32);
    g.moveTo(64, 32);
    g.lineTo(76, 20);
    g.moveTo(64, 32);
    g.lineTo(76, 44);
    g.stroke();
    return new THREE.CanvasTexture(c);
  };

  let printTex = createPrintTexture(SHOES[currentIdx].colors.main);
  const prints: THREE.Mesh[] = [];
  let lastStepInt = 0;
  let walkPhase = 0; // continuous step units
  let jumpVel = 0;
  let jumpY = 0;

  const spawnPrint = (x: number, z: number) => {
    const m = new THREE.Mesh(
      printGeo,
      new THREE.MeshBasicMaterial({
        map: printTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    m.position.set(x, -0.315, z);
    printsGroup.add(m);
    prints.push(m);
    if (prints.length > 18) {
      const old = prints.shift()!;
      printsGroup.remove(old);
    }
  };

  const onPointerDown = () => {
    jumpVel = 2.6;
    return true;
  };

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    camera.position.z = w < h ? 5.2 : 3.8;
  };

  const update = (dt: number, _q: number, localProgress: number, time: number) => {
    const idx = roostStore.getState().selectedShoeIndex;
    if (idx !== currentIdx) {
      scene.remove(leftShoe.root, rightShoe.root);
      currentIdx = idx;
      leftShoe = buildShoeRig(SHOES[currentIdx], "full");
      rightShoe = buildShoeRig(SHOES[currentIdx], "full");
      leftShoe.root.scale.setScalar(0.9);
      rightShoe.root.scale.setScalar(0.9);
      scene.add(leftShoe.root, rightShoe.root);
      printTex = createPrintTexture(SHOES[currentIdx].colors.main);
      letters.forEach((l) => l.uniforms.uColor.value.set(SHOES[currentIdx].colors.main));
    }

    // Whole-step walking target driven by localProgress
    const targetSteps = Math.round(localProgress * 8);
    if (Math.abs(targetSteps - walkPhase) > 0.01) {
      const dir = Math.sign(targetSteps - walkPhase);
      walkPhase += dir * Math.min(Math.abs(targetSteps - walkPhase), dt * 2.6);
    } else {
      walkPhase = targetSteps;
    }

    const currentStepInt = Math.floor(walkPhase);
    const stepFrac = walkPhase - currentStepInt;
    const isMoving = Math.abs(targetSteps - walkPhase) > 0.02;

    if (currentStepInt !== lastStepInt) {
      lastStepInt = currentStepInt;
      const worldX = -2.2 + currentStepInt * 0.55;
      spawnPrint(worldX, currentStepInt % 2 === 0 ? 0.22 : -0.08);
      letters.forEach((l) => {
        if (Math.abs(l.x - worldX) < 0.7) l.rock = 1;
      });
    }

    // Jump physics
    if (jumpY > 0 || jumpVel > 0) {
      jumpY += jumpVel * dt;
      jumpVel -= 9.8 * dt;
      if (jumpY <= 0) {
        jumpY = 0;
        jumpVel = 0;
      }
    }

    const baseX = -2.2 + walkPhase * 0.55;
    const leftSwing = currentStepInt % 2 === 0 ? Math.sin(stepFrac * Math.PI) : 0;
    const rightSwing = currentStepInt % 2 === 1 ? Math.sin(stepFrac * Math.PI) : 0;

    // Idle toe tap when standing still
    const toeTap = !isMoving ? Math.max(0, Math.sin(time * 4.2)) * 0.14 : 0;

    leftShoe.root.position.set(baseX - 0.15, -0.32 + leftSwing * 0.22 + jumpY, 0.22);
    rightShoe.root.position.set(baseX + 0.15, -0.32 + rightSwing * 0.22 + jumpY, -0.08);

    leftShoe.setWalkBend(leftSwing * 0.04, leftSwing * 0.28 + toeTap);
    rightShoe.setWalkBend(rightSwing * 0.04, rightSwing * 0.28);

    // Paint climbs the letters behind the shoes
    letters.forEach((l) => {
      const targetPaint = l.x <= baseX + 0.2 ? 1.0 : 0.0;
      l.uniforms.uPaint.value = THREE.MathUtils.lerp(
        l.uniforms.uPaint.value,
        targetPaint,
        Math.min(1, dt * 4.5)
      );
      l.rock = Math.max(0, l.rock - dt * 3);
      l.mesh.rotation.z = Math.sin(l.rock * Math.PI * 3) * 0.06 * l.rock;
    });

    // Fade old prints gently
    prints.forEach((p, idx) => {
      const mat = p.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0.15, 0.85 - (prints.length - 1 - idx) * 0.05);
    });
  };

  return {
    id: 3,
    name: "Walk",
    scene,
    camera,
    update,
    resize,
    onPointerDown,
  };
}

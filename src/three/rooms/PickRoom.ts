import * as THREE from "three";
import { SHOES } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

export function createPickRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 40);
  camera.position.set(0, 0.35, 3.6);
  camera.lookAt(0, 0.18, 0);

  // Dark room background color
  const bgColor = new THREE.Color(SHOES[0].colors.room);
  const targetBgColor = new THREE.Color(SHOES[0].colors.room);
  scene.background = bgColor;

  // Lights
  const hemi = new THREE.HemisphereLight(0xffffff, 0x221118, 0.9);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff5ee, 2.0);
  key.position.set(2.2, 4.0, 3.2);
  scene.add(key);
  const sunRim = new THREE.PointLight(SHOES[0].colors.sun, 4.5, 8);
  sunRim.position.set(0.35, 0.35, -1.0);
  scene.add(sunRim);

  // Sun disc shader (burns outwards from center on shoe change)
  const sunUniforms = {
    uColorOld: { value: new THREE.Color(SHOES[0].colors.sun) },
    uColorNew: { value: new THREE.Color(SHOES[0].colors.sun) },
    uBurn: { value: 1.0 },
    uTime: { value: 0 },
  };

  const sunMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: sunUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uColorOld;
      uniform vec3 uColorNew;
      uniform float uBurn;
      uniform float uTime;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float burnMask = smoothstep(uBurn - 0.15, uBurn + 0.02, r);
        vec3 col = mix(uColorNew, uColorOld, burnMask);

        float disc = 1.0 - smoothstep(0.62, 0.65, r);
        float hotEdge = smoothstep(0.54, 0.63, r) * (1.0 - smoothstep(0.63, 0.67, r));
        float glow = exp(-r * 2.8) * 0.72;

        vec3 finalCol = col * (disc * 0.95 + glow) + vec3(1.0, 0.85, 0.92) * hotEdge * 0.45;
        float alpha = clamp(disc + glow * 0.85, 0.0, 1.0);
        gl_FragColor = vec4(finalCol, alpha);
      }
    `,
  });

  const sunMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), sunMat);
  sunMesh.position.set(0.35, 0.32, -1.6);
  scene.add(sunMesh);

  // Wet floor with streaked reflection & shoe occlusion
  const floorUniforms = {
    uSunColor: { value: new THREE.Color(SHOES[0].colors.sun) },
    uTime: { value: 0 },
    uShoeX: { value: 0.32 },
  };
  const floorMat = new THREE.ShaderMaterial({
    uniforms: floorUniforms,
    vertexShader: `
      varying vec2 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec2 vWorld;
      uniform vec3 uSunColor;
      uniform float uTime;
      uniform float uShoeX;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        float dx = vWorld.x - 0.35;
        float streak = exp(-dx * dx * 2.2);
        float ripple = sin(vWorld.y * 28.0 + uTime * 1.4 + hash(floor(vWorld * 18.0)) * 3.0);
        float broken = smoothstep(-0.2, 0.7, ripple);
        float occ = 1.0 - 0.68 * exp(-pow((vWorld.x - uShoeX) * 2.6, 2.0)) * smoothstep(-1.4, 0.5, vWorld.y);
        float distFade = exp(-abs(vWorld.y) * 0.35);

        vec3 base = vec3(0.03, 0.01, 0.02);
        vec3 col = base + uSunColor * streak * broken * occ * distFade * 0.55;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.52, -1);
  scene.add(floor);

  // Lazy cache of shoe rigs for Pick
  const rigs = new Map<number, ShoeRig>();
  const getRig = (idx: number) => {
    let r = rigs.get(idx);
    if (!r) {
      r = buildShoeRig(SHOES[idx], "full");
      r.root.scale.setScalar(1.38);
      rigs.set(idx, r);
    }
    return r;
  };

  let currentIdx = roostStore.getState().selectedShoeIndex;
  let activeRig = getRig(currentIdx);
  let outgoingRig: ShoeRig | null = null;
  let transitionT = 1;
  scene.add(activeRig.root);

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    const isPortrait = w < h;
    sunMesh.position.set(isPortrait ? 0 : 0.38, isPortrait ? 0.25 : 0.32, -1.6);
    camera.position.z = isPortrait ? 4.6 : 3.6;
  };

  const update = (dt: number, q: number, _lp: number, time: number) => {
    const stateIdx = roostStore.getState().selectedShoeIndex;
    if (stateIdx !== currentIdx) {
      // Trigger transition
      if (outgoingRig && outgoingRig !== activeRig) {
        scene.remove(outgoingRig.root);
      }
      outgoingRig = activeRig;
      currentIdx = stateIdx;
      activeRig = getRig(currentIdx);
      scene.add(activeRig.root);

      sunUniforms.uColorOld.value.copy(sunUniforms.uColorNew.value);
      sunUniforms.uColorNew.value.set(SHOES[currentIdx].colors.sun);
      sunUniforms.uBurn.value = 0;
      targetBgColor.set(SHOES[currentIdx].colors.room);
      transitionT = 0;
    }

    if (transitionT < 1) {
      transitionT = Math.min(1, transitionT + dt * 2.1);
      sunUniforms.uBurn.value = transitionT * 1.15;
    }
    bgColor.lerp(targetBgColor, Math.min(1, dt * 4));
    sunRim.color.lerp(sunUniforms.uColorNew.value, Math.min(1, dt * 4));
    floorUniforms.uSunColor.value.copy(sunRim.color);
    floorUniforms.uTime.value = time;
    sunUniforms.uTime.value = time;

    const ease = 1 - Math.pow(1 - transitionT, 3);
    const isPortrait = camera.aspect < 1;
    const targetX = isPortrait ? 0 : 0.38;
    const targetY = isPortrait ? -0.05 : 0.04;

    // Incoming shoe grows out of the sun
    activeRig.root.visible = q <= 0.04; // handed off to flight shoe when scrolling down
    activeRig.root.position.set(
      targetX,
      targetY + Math.sin(time * 1.6) * 0.035,
      THREE.MathUtils.lerp(-1.2, 0.15, ease)
    );
    activeRig.root.scale.setScalar(THREE.MathUtils.lerp(0.25, 1.38, ease));
    activeRig.root.rotation.set(0.06, -0.25 + Math.sin(time * 0.7) * 0.06, 0.14);

    if (outgoingRig) {
      outgoingRig.root.position.set(
        THREE.MathUtils.lerp(targetX, targetX + 1.8, ease),
        targetY + ease * 0.25,
        THREE.MathUtils.lerp(0.15, 3.2, ease)
      );
      outgoingRig.root.rotation.y += dt * 1.5;
      if (transitionT >= 1) {
        scene.remove(outgoingRig.root);
        outgoingRig = null;
      }
    }
  };

  let dragStartX: number | null = null;
  const onPointerDown = (ndcX: number) => {
    dragStartX = ndcX;
    return true;
  };
  const onPointerMove = (ndcX: number) => {
    if (dragStartX === null) return;
    const dx = ndcX - dragStartX;
    if (Math.abs(dx) > 0.14) {
      roostStore.setSelectedShoe(
        roostStore.getState().selectedShoeIndex + (dx < 0 ? 1 : -1)
      );
      dragStartX = ndcX;
    }
  };
  const onPointerUp = () => {
    dragStartX = null;
  };

  return {
    id: 0,
    name: "Pick",
    scene,
    camera,
    update,
    resize,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

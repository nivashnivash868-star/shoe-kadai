import * as THREE from "three";
import { SHOES, type ShoeSpec } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { addStudioLights } from "@/three/studioEnv";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

interface Cell {
  rig: ShoeRig;
  spec: ShoeSpec;
  row: number;
  col: number;
  spherePos: THREE.Vector3;
  wallPos: THREE.Vector3;
  visible: boolean;
}

function matchesFilter(spec: ShoeSpec, filter: string): boolean {
  if (filter === "Everything") return true;
  if (filter === "Boots") return spec.cut === "boot";
  if (filter === "High") return spec.cut === "high";
  if (filter === "Low") return spec.cut === "low";
  if (filter === "Under ₹12,000") return spec.price < 12000;
  return true;
}

export function createBallRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfaf9f6);
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 40);
  camera.position.set(0, 0, 5.2);

  addStudioLights(scene);

  const cluster = new THREE.Group();
  scene.add(cluster);

  const rows = 6;
  const cols = 13;
  const cells: Cell[] = [];
  const raycaster = new THREE.Raycaster();
  const pointerVec = new THREE.Vector2();

  // Build 6x13 = 78 light shoe models
  for (let r = 0; r < rows; r++) {
    const phi = ((r + 0.5) / rows) * Math.PI * 0.84 + Math.PI * 0.08;
    for (let c = 0; c < cols; c++) {
      const spec = SHOES[(c + r * 3) % SHOES.length];
      const rig = buildShoeRig(spec, "light");
      rig.root.scale.setScalar(0.54);
      rig.root.userData.shoeId = spec.id;

      const theta = (c / cols) * Math.PI * 2;
      const radius = 1.65;
      const sx = radius * Math.sin(phi) * Math.cos(theta);
      const sy = radius * Math.cos(phi);
      const sz = radius * Math.sin(phi) * Math.sin(theta);

      const wx = (c - (cols - 1) / 2) * 0.72;
      const wy = ((rows - 1) / 2 - r) * 0.58;
      const wz = 0;

      cluster.add(rig.root);
      cells.push({
        rig,
        spec,
        row: r,
        col: c,
        spherePos: new THREE.Vector3(sx, sy, sz),
        wallPos: new THREE.Vector3(wx, wy, wz),
        visible: true,
      });
    }
  }

  // Detail shoe shown when picked
  let pickedRig: ShoeRig | null = null;
  let currentPickedId: string | null = null;
  let currentFilter = "Everything";
  let k = 0; // 0 = ball, 1 = flat wall
  let rotY = 0;
  let rotX = 0;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let moved = false;
  let lastX = 0;
  let lastY = 0;

  const onPointerDown = (ndcX: number, ndcY: number) => {
    dragging = true;
    moved = false;
    lastX = ndcX;
    lastY = ndcY;
    return true;
  };

  const onPointerMove = (ndcX: number, ndcY: number) => {
    if (!dragging) return;
    const dx = ndcX - lastX;
    const dy = ndcY - lastY;
    if (Math.abs(dx) > 0.004 || Math.abs(dy) > 0.004) moved = true;
    lastX = ndcX;
    lastY = ndcY;

    if (roostStore.getState().ballZoomed) {
      panX = THREE.MathUtils.clamp(panX + dx * 3.2, -3.2, 3.2);
      panY = THREE.MathUtils.clamp(panY + dy * 2.2, -1.6, 1.6);
    } else {
      rotY += dx * 2.8;
      rotX = THREE.MathUtils.clamp(rotX - dy * 1.8, -0.8, 0.8);
    }
  };

  const onPointerUp = () => {
    if (!dragging) return;
    dragging = false;
    if (!moved) {
      // Tap: if not zoomed, zoom in; if zoomed, raycast shoe
      if (!roostStore.getState().ballZoomed) {
        roostStore.setBallZoomed(true);
      } else {
        pointerVec.set(lastX, lastY);
        raycaster.setFromCamera(pointerVec, camera);
        const hits = raycaster.intersectObjects(cluster.children, true);
        if (hits.length > 0) {
          let obj: THREE.Object3D | null = hits[0].object;
          while (obj && !obj.userData.shoeId) obj = obj.parent;
          if (obj?.userData.shoeId) {
            roostStore.setBallPickedShoeId(obj.userData.shoeId);
            roostStore.setSelectedShoeById(obj.userData.shoeId);
          }
        }
      }
    }
  };

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  };

  const update = (dt: number, _q: number, _lp: number, time: number) => {
    const state = roostStore.getState();

    if (state.ballFilter !== currentFilter) {
      currentFilter = state.ballFilter;
      cells.forEach((cell) => {
        cell.visible = matchesFilter(cell.spec, currentFilter);
      });
    }

    const targetK = state.ballZoomed ? 1 : 0;
    k = THREE.MathUtils.lerp(k, targetK, Math.min(1, dt * 4.8));

    camera.position.z = THREE.MathUtils.lerp(5.2, 3.6, k);
    camera.position.x = THREE.MathUtils.lerp(0, -panX * k, k);
    camera.position.y = THREE.MathUtils.lerp(0, -panY * k, k);

    if (!dragging && k < 0.2) {
      rotY += dt * 0.22;
    }

    cluster.rotation.y = THREE.MathUtils.lerp(rotY, 0, k);
    cluster.rotation.x = THREE.MathUtils.lerp(rotX, 0, k);

    cells.forEach((cell) => {
      const isPicked = state.ballPickedShoeId === cell.spec.id && k > 0.7;
      cell.rig.root.position.lerpVectors(cell.spherePos, cell.wallPos, k);

      const targetScale = !cell.visible ? 0.001 : isPicked ? 0.001 : 0.54;
      const curScale = cell.rig.root.scale.x;
      const nextScale = THREE.MathUtils.lerp(curScale, targetScale, Math.min(1, dt * 7));
      cell.rig.root.scale.setScalar(nextScale);
      cell.rig.root.visible = nextScale > 0.01;

      if (k < 0.5) {
        cell.rig.root.lookAt(0, 0, 0);
        cell.rig.root.rotateY(Math.PI / 2);
      } else {
        cell.rig.root.rotation.set(0.08, -0.35 + Math.sin(time * 0.8 + cell.col) * 0.08, 0);
      }
    });

    // Picked close-up shoe
    if (state.ballPickedShoeId !== currentPickedId) {
      if (pickedRig) {
        scene.remove(pickedRig.root);
        pickedRig = null;
      }
      currentPickedId = state.ballPickedShoeId;
      if (currentPickedId) {
        const spec = SHOES.find((s) => s.id === currentPickedId) ?? SHOES[0];
        pickedRig = buildShoeRig(spec, "full");
        pickedRig.root.scale.setScalar(1.25);
        scene.add(pickedRig.root);
      }
    }

    if (pickedRig) {
      pickedRig.root.position.set(camera.position.x, camera.position.y + 0.05, 1.5);
      pickedRig.root.rotation.y = -0.3 + Math.sin(time * 1.1) * 0.25;
    }
  };

  return {
    id: 4,
    name: "Ball",
    scene,
    camera,
    update,
    resize,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

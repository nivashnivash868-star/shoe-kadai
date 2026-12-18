import * as THREE from "three";
import { PORTRAITS } from "@/data/portraits";
import { getShoeById } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { createBirdFilm, type BirdFilm } from "@/three/proceduralMedia";
import { addStudioLights } from "@/three/studioEnv";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

interface FrameEntry {
  id: string;
  group: THREE.Group;
  film: BirdFilm;
  shoe: ShoeRig;
  baseX: number;
  baseZ: number;
}

export function createPortraitsRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfaf9f6);
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 30);
  camera.position.set(0, 0.2, 5.2);
  camera.lookAt(0, 0.15, 0);

  addStudioLights(scene);

  const entries: FrameEntry[] = [];
  const raycaster = new THREE.Raycaster();
  const pointerVec = new THREE.Vector2();

  PORTRAITS.forEach((p, idx) => {
    const group = new THREE.Group();
    const x = (idx - 2) * 1.18;
    const z = Math.abs(idx - 2) * -0.06;
    group.position.set(x, 0.15, z);
    group.userData.portraitId = p.id;

    // Lacquered frame
    const frameMat = new THREE.MeshStandardMaterial({
      color: p.frameColor,
      roughness: 0.22,
      metalness: 0.08,
    });
    const outerW = 1.02;
    const outerH = 1.32;
    const border = 0.09;

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(outerW, border, 0.12), frameMat);
    topBar.position.y = outerH / 2 - border / 2;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(outerW, border + 0.08, 0.22), frameMat);
    botBar.position.set(0, -outerH / 2 + border / 2, 0.05);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(border, outerH, 0.12), frameMat);
    leftBar.position.x = -outerW / 2 + border / 2;
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(border, outerH, 0.12), frameMat);
    rightBar.position.x = outerW / 2 - border / 2;

    group.add(topBar, botBar, leftBar, rightBar);

    // Recessed bird film plane (behind the opening for true window parallax)
    const film = createBirdFilm(p);
    const filmPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.96, 1.24),
      new THREE.MeshBasicMaterial({ map: film.texture })
    );
    filmPlane.position.z = -0.18;
    group.add(filmPlane);

    // Matching shoe climbing out onto the ledge
    const shoe = buildShoeRig(getShoeById(p.shoeId), "full");
    shoe.root.scale.setScalar(0.68);
    shoe.root.position.set(0, -outerH / 2 + border + 0.02, 0.16);
    shoe.root.rotation.set(0.08, -0.35, 0.05);
    group.add(shoe.root);

    scene.add(group);
    entries.push({ id: p.id, group, film, shoe, baseX: x, baseZ: z });
  });

  let dragging = false;
  let lastX = 0;
  let detailYaw = -0.35;

  const onPointerDown = (ndcX: number, ndcY: number) => {
    const activeId = roostStore.getState().activePortraitId;
    if (activeId) {
      dragging = true;
      lastX = ndcX;
      return true;
    }

    pointerVec.set(ndcX, ndcY);
    raycaster.setFromCamera(pointerVec, camera);
    const hits = raycaster.intersectObjects(scene.children, true);
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj && !obj.userData.portraitId) obj = obj.parent;
      if (obj?.userData.portraitId) {
        roostStore.setActivePortraitId(obj.userData.portraitId);
        const p = PORTRAITS.find((item) => item.id === obj!.userData.portraitId);
        if (p) roostStore.setSelectedShoeById(p.shoeId);
        detailYaw = -0.35;
        return true;
      }
    }
    return false;
  };

  const onPointerMove = (ndcX: number) => {
    if (!dragging) return;
    detailYaw += (ndcX - lastX) * 4.0;
    lastX = ndcX;
  };

  const onPointerUp = () => {
    dragging = false;
  };

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  };

  const update = (dt: number, q: number, _lp: number, time: number) => {
    const activeId = roostStore.getState().activePortraitId;
    const isPortraitViewport = camera.aspect < 1;
    const baseCamZ = isPortraitViewport ? 7.4 : 5.2;

    if (activeId) {
      const target = entries.find((e) => e.id === activeId);
      if (target) {
        camera.position.lerp(
          new THREE.Vector3(target.baseX, 0.15, 2.15),
          Math.min(1, dt * 5)
        );
        camera.lookAt(target.baseX, 0.15, 0);
        target.shoe.root.rotation.y = THREE.MathUtils.lerp(
          target.shoe.root.rotation.y,
          detailYaw,
          Math.min(1, dt * 8)
        );
      }
    } else {
      camera.position.lerp(
        new THREE.Vector3(0, 0.2, baseCamZ),
        Math.min(1, dt * 5)
      );
      camera.lookAt(0, 0.15, 0);
    }

    // Only animate bird films when room is visible
    const visible = Math.abs(q) < 1.1;
    entries.forEach((e, idx) => {
      if (visible) e.film.update(time + idx * 0.4);
      e.group.rotation.y = Math.sin(time * 0.6 + idx * 1.1) * 0.04;
      if (!activeId) {
        e.shoe.root.rotation.y = -0.35 + Math.sin(time * 0.9 + idx) * 0.08;
      }
    });
  };

  return {
    id: 5,
    name: "Portraits",
    scene,
    camera,
    update,
    resize,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

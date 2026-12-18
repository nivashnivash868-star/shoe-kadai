import * as THREE from "three";
import { STORIES } from "@/data/stories";
import { roostStore } from "@/store/roostStore";
import { createStoryPhotoTexture } from "@/three/proceduralMedia";
import { addStudioLights } from "@/three/studioEnv";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

export function createStoriesRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfaf9f6);
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 30);
  camera.position.set(0, 0.95, 3.8);
  camera.lookAt(0, 0.15, 0);

  addStudioLights(scene);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.45;
  floor.receiveShadow = true;
  scene.add(floor);

  // Shoebox
  const boxGroup = new THREE.Group();
  boxGroup.position.set(0, -0.42, 0);
  scene.add(boxGroup);

  const boxMat = new THREE.MeshStandardMaterial({
    color: STORIES[0].boxColor,
    roughness: 0.52,
  });
  const boxBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 1.15), boxMat);
  boxBody.position.y = 0.28;
  boxBody.castShadow = true;
  boxBody.receiveShadow = true;
  boxGroup.add(boxBody);

  // Box lid hinged at back
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.56, -0.57);
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 1.22), boxMat);
  lidMesh.position.set(0, 0.02, 0.57);
  lidPivot.add(lidMesh);
  boxGroup.add(lidPivot);

  // Six polaroid photo cards
  const cards: THREE.Mesh[] = STORIES.map((st, idx) => {
    const frontMat = new THREE.MeshBasicMaterial({
      map: createStoryPhotoTexture(st),
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: st.paperColor,
      roughness: 0.85,
    });
    const sideMat = new THREE.MeshBasicMaterial({ color: 0xf0ede6 });

    const card = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.95, 0.015), [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      frontMat,
      backMat,
    ]);
    card.castShadow = true;
    card.position.set((idx - 2.5) * 0.16, 0.48, (idx - 2.5) * 0.08);
    boxGroup.add(card);
    return card;
  });

  let lidOpen = 0;
  let flipT = 0;
  const targetBoxColor = new THREE.Color(STORIES[0].boxColor);

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    camera.position.z = w < h ? 4.9 : 3.8;
  };

  const update = (dt: number, q: number, localProgress: number, time: number) => {
    const state = roostStore.getState();

    // Update active story from scroll progress when inside Stories
    if (Math.abs(q) < 0.25 && !state.storyFlipped) {
      const idx = Math.min(5, Math.floor(localProgress * 6));
      roostStore.setActiveStoryIndex(idx);
    }

    const activeIdx = roostStore.getState().activeStoryIndex;
    targetBoxColor.set(STORIES[activeIdx].boxColor);
    boxMat.color.lerp(targetBoxColor, Math.min(1, dt * 5));

    const shouldOpen = Math.abs(q) < 0.6;
    lidOpen = THREE.MathUtils.lerp(lidOpen, shouldOpen ? 1 : 0, Math.min(1, dt * 4));
    lidPivot.rotation.x = -lidOpen * 1.95;

    flipT = THREE.MathUtils.lerp(
      flipT,
      state.storyFlipped ? 1 : 0,
      Math.min(1, dt * 5.5)
    );

    cards.forEach((card, i) => {
      const rel = i - activeIdx;
      const isSelected = i === activeIdx;

      const baseX = rel * 0.22;
      const baseY = 0.44 + (isSelected ? 0.32 : 0.06 - Math.abs(rel) * 0.03) * lidOpen;
      const baseZ = rel * 0.14;
      const baseRotZ = -rel * 0.07;

      if (isSelected && flipT > 0.01) {
        // Lift over rim, bring toward camera, turn 180 deg
        const targetPos = new THREE.Vector3(0, 1.15, 1.75);
        const curBase = new THREE.Vector3(baseX, baseY, baseZ);
        card.position.lerpVectors(curBase, targetPos, flipT);
        card.rotation.set(
          THREE.MathUtils.lerp(0, -0.18, flipT),
          flipT * Math.PI,
          THREE.MathUtils.lerp(baseRotZ, 0, flipT)
        );
      } else {
        card.position.lerp(
          new THREE.Vector3(baseX, baseY + Math.sin(time * 1.4 + i) * 0.01, baseZ),
          Math.min(1, dt * 7)
        );
        card.rotation.set(0, 0, baseRotZ);
      }
    });
  };

  return {
    id: 6,
    name: "Stories",
    scene,
    camera,
    update,
    resize,
  };
}

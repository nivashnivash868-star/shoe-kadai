import * as THREE from "three";
import { SHOES } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { createPlateRimTexture } from "@/three/proceduralMedia";
import { addStudioLights } from "@/three/studioEnv";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

export function createLookRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfaf9f6);
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 30);
  camera.position.set(0, 0.65, 3.35);
  camera.lookAt(0, 0.28, 0);

  addStudioLights(scene);

  // Studio paper floor receiving soft shadows
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.12 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.34;
  floor.receiveShadow = true;
  scene.add(floor);

  // Pedestal plates
  const plateGroup = new THREE.Group();
  plateGroup.position.set(0, -0.3, 0);
  scene.add(plateGroup);

  const outerPlateMat = new THREE.MeshStandardMaterial({
    color: SHOES[0].colors.plate,
    roughness: 0.42,
  });
  const outerPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.18, 0.04, 64),
    outerPlateMat
  );
  outerPlate.receiveShadow = true;
  plateGroup.add(outerPlate);

  // Tick marks on outer plate
  const tickGeo = new THREE.BoxGeometry(0.012, 0.004, 0.07);
  const tickMat = new THREE.MeshBasicMaterial({ color: 0x331111 });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, tickMat);
    tick.position.set(Math.sin(a) * 1.05, 0.022, Math.cos(a) * 1.05);
    tick.rotation.y = a;
    plateGroup.add(tick);
  }

  let innerRimMat = new THREE.MeshStandardMaterial({
    map: createPlateRimTexture(
      `${SHOES[0].name} ${SHOES[0].priceFormatted}`,
      "#eae6de"
    ),
    roughness: 0.4,
  });
  const innerPlateTopMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f4,
    roughness: 0.38,
  });
  const innerPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.7, 0.065, 64),
    [innerRimMat, innerPlateTopMat, innerPlateTopMat]
  );
  innerPlate.position.y = 0.045;
  innerPlate.receiveShadow = true;
  plateGroup.add(innerPlate);

  // Shoe rigs cache
  const rigs = new Map<number, ShoeRig>();
  const getRig = (idx: number) => {
    let r = rigs.get(idx);
    if (!r) {
      r = buildShoeRig(SHOES[idx], "full");
      rigs.set(idx, r);
    }
    return r;
  };

  let currentIdx = roostStore.getState().selectedShoeIndex;
  let activeRig = getRig(currentIdx);
  activeRig.root.position.set(0, -0.22, 0);
  scene.add(activeRig.root);

  let explodeCurrent = 1;

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    camera.position.z = w < h ? 4.4 : 3.35;
  };

  const update = (dt: number, q: number, localProgress: number, time: number) => {
    const state = roostStore.getState();
    if (state.selectedShoeIndex !== currentIdx) {
      scene.remove(activeRig.root);
      currentIdx = state.selectedShoeIndex;
      activeRig = getRig(currentIdx);
      activeRig.root.position.set(0, -0.22, 0);
      scene.add(activeRig.root);

      const spec = SHOES[currentIdx];
      outerPlateMat.color.set(spec.colors.plate);
      innerRimMat.map?.dispose();
      innerRimMat.map = createPlateRimTexture(
        `${spec.name} ${spec.priceFormatted}`,
        "#eae6de"
      );
      innerRimMat.needsUpdate = true;
    }

    // Hide during flight handoff when scrolling between Pick/Look/Line
    activeRig.root.visible = Math.abs(q) <= 0.04;

    const targetExplode = state.lookExploded ? 1 : 0;
    explodeCurrent = THREE.MathUtils.lerp(
      explodeCurrent,
      targetExplode,
      Math.min(1, dt * 6.5)
    );
    activeRig.setExplode(explodeCurrent);

    // Determine active layer from scroll localProgress (0..1 -> 5 layers)
    const layerIdx = Math.min(4, Math.floor(localProgress * 5));
    if (Math.abs(q) < 0.2) {
      roostStore.setLookLayerIndex(layerIdx);
    }

    const layers = [
      activeRig.upperGroup,
      activeRig.sockGroup,
      activeRig.footbedGroup,
      activeRig.springsGroup,
      activeRig.soleGroup,
    ];
    layers.forEach((grp, i) => {
      const isFocused = state.lookExploded && i === layerIdx;
      const targetZ = isFocused ? 0.16 : 0;
      const targetRotY = isFocused ? Math.sin(time * 1.4) * 0.22 : 0;
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, targetZ, Math.min(1, dt * 7));
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetRotY, Math.min(1, dt * 7));
    });

    activeRig.root.rotation.y = -0.2 + Math.sin(time * 0.45) * 0.08;
    plateGroup.rotation.y = Math.sin(time * 0.25) * 0.05;
  };

  return {
    id: 1,
    name: "Look",
    scene,
    camera,
    update,
    resize,
  };
}

import * as THREE from "three";
import { getShoeById } from "@/data/shoes";
import { roostStore, type PackingRequest } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { addStudioLights } from "@/three/studioEnv";

/**
 * Shared 3D folding shoebox overlay rendered on top of the active room
 * whenever the visitor taps a size or "Add to bag".
 */
export function createPackingOverlay(envMap: THREE.Texture) {
  const scene = new THREE.Scene();
  scene.environment = envMap;

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 30);
  camera.position.set(0, 0.9, 3.6);
  camera.lookAt(0, 0.1, 0);

  addStudioLights(scene);

  const boxGroup = new THREE.Group();
  scene.add(boxGroup);

  const W = 1.28;
  const D = 0.72;
  const H = 0.52;

  const cardMat = new THREE.MeshStandardMaterial({
    color: "#cc2b2b",
    roughness: 0.52,
    side: THREE.DoubleSide,
  });

  // Base floor of the box
  const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(W, 0.02, D), cardMat);
  boxGroup.add(baseMesh);

  // Hinged walls
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0.01, D / 2);
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.02), cardMat);
  frontWall.position.y = H / 2;
  frontPivot.add(frontWall);
  boxGroup.add(frontPivot);

  const backPivot = new THREE.Group();
  backPivot.position.set(0, 0.01, -D / 2);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.02), cardMat);
  backWall.position.y = H / 2;
  backPivot.add(backWall);
  boxGroup.add(backPivot);

  const leftPivot = new THREE.Group();
  leftPivot.position.set(-W / 2, 0.01, 0);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.02, H, D), cardMat);
  leftWall.position.y = H / 2;
  leftPivot.add(leftWall);
  boxGroup.add(leftPivot);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(W / 2, 0.01, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.02, H, D), cardMat);
  rightWall.position.y = H / 2;
  rightPivot.add(rightWall);
  boxGroup.add(rightPivot);

  // Lid hinged on back wall top
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, H, 0);
  const lidMesh = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.05, 0.05, D + 0.05),
    cardMat
  );
  lidMesh.position.set(0, 0.02, D / 2);
  lidPivot.add(lidMesh);
  backPivot.add(lidPivot);

  // Tissue paper sheet
  const tissueMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f2,
    roughness: 0.9,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  const tissue = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, D * 0.85), tissueMat);
  tissue.rotation.x = -Math.PI / 2;
  tissue.position.y = 0.06;
  boxGroup.add(tissue);

  let activeShoe: ShoeRig | null = null;
  let activeRequest: PackingRequest | null = null;
  let progress = 0;

  const startRequest = (req: PackingRequest) => {
    activeRequest = req;
    progress = 0;
    const spec = getShoeById(req.shoeId);
    cardMat.color.set(spec.colors.main);
    if (activeShoe) boxGroup.remove(activeShoe.root);
    activeShoe = buildShoeRig(spec, "full");
    activeShoe.root.scale.setScalar(0.95);
    boxGroup.add(activeShoe.root);
    boxGroup.visible = true;
  };

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  };

  const update = (dt: number) => {
    const req = roostStore.getState().packingRequest;
    if (req && (!activeRequest || req.id !== activeRequest.id)) {
      startRequest(req);
    }

    if (!activeRequest) {
      boxGroup.visible = false;
      return false;
    }

    // Complete in ~2.4 seconds
    progress += dt / 2.4;

    // 0.0 - 0.25: walls fold up
    const foldT = Math.min(1, progress / 0.25);
    const sideAngle = (1 - foldT) * (Math.PI / 2);
    frontPivot.rotation.x = sideAngle;
    backPivot.rotation.x = -sideAngle;
    leftPivot.rotation.z = sideAngle;
    rightPivot.rotation.z = -sideAngle;

    // 0.2 - 0.5: shoe lies back & drops in
    const shoeT = THREE.MathUtils.clamp((progress - 0.2) / 0.3, 0, 1);
    if (activeShoe) {
      activeShoe.root.position.set(
        0,
        THREE.MathUtils.lerp(0.85, 0.14, shoeT),
        0
      );
      activeShoe.root.rotation.set(
        THREE.MathUtils.lerp(0, Math.PI / 2.2, shoeT),
        0,
        0
      );
      activeShoe.root.visible = progress < 0.72;
    }

    // Tissue paper
    tissue.visible = progress > 0.18 && progress < 0.72;
    tissue.position.y = THREE.MathUtils.lerp(0.65, 0.24, shoeT);

    // 0.5 - 0.7: lid shuts
    const lidT = THREE.MathUtils.clamp((progress - 0.5) / 0.2, 0, 1);
    lidPivot.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.88, 0, lidT);

    // 0.7 - 1.0: fly in a curve to bag (top-right)
    const flyT = THREE.MathUtils.clamp((progress - 0.7) / 0.3, 0, 1);
    const easeFly = flyT * flyT;
    boxGroup.position.set(
      THREE.MathUtils.lerp(0, 2.35, easeFly),
      THREE.MathUtils.lerp(-0.1, 1.55, easeFly) + Math.sin(flyT * Math.PI) * 0.35,
      THREE.MathUtils.lerp(0, -1.2, easeFly)
    );
    boxGroup.scale.setScalar(THREE.MathUtils.lerp(1, 0.08, easeFly));
    boxGroup.rotation.set(0.15, flyT * 1.4, -flyT * 0.3);

    if (progress >= 1) {
      const doneReq = activeRequest;
      activeRequest = null;
      boxGroup.visible = false;
      roostStore.finishPack(doneReq.shoeId, doneReq.size);
    }

    return true;
  };

  return { scene, camera, update, resize };
}

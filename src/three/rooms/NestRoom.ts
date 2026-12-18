import * as THREE from "three";
import { SHOES } from "@/data/shoes";
import { roostStore } from "@/store/roostStore";
import { buildShoeRig, type ShoeRig } from "@/three/shoeBuilder";
import { addStudioLights } from "@/three/studioEnv";
import type { RoomContext, RoomModule } from "@/three/rooms/types";

interface PhysicsShoe {
  rig: ShoeRig;
  body: import("@dimforge/rapier3d-compat").RigidBody;
}

export function createNestRoom(ctx: RoomContext): RoomModule {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfaf9f6);
  scene.environment = ctx.envMap;

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 40);
  camera.position.set(0, 1.2, 5.2);
  camera.lookAt(0, 0.45, 0);

  addStudioLights(scene);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 14),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  scene.add(floor);

  // Big red 3D "SHOE KADAI" letters
  const roostLetters = new THREE.Group();
  const letterMat = new THREE.MeshStandardMaterial({
    color: 0xe02424,
    roughness: 0.38,
  });
  const word = "SHOE KADAI";
  word.split("").forEach((ch, i) => {
    if (ch === " ") return;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 384;
    const g = c.getContext("2d")!;
    g.fillStyle = "#e02424";
    g.font = "900 300px Impact, Arial Narrow, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(ch, 128, 200);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 1.45),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.2 })
    );
    m.position.set((i - 4.5) * 0.56, 0.48, -0.45);
    roostLetters.add(m);

    // Subtle backing plinth for shadows
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, 0.25), letterMat);
    block.position.set((i - 4.5) * 0.56, 0.28, -0.58);
    block.castShadow = true;
    block.visible = false;
    roostLetters.add(block);
  });
  scene.add(roostLetters);

  let RAPIER: typeof import("@dimforge/rapier3d-compat") | null = null;
  let world: import("@dimforge/rapier3d-compat").World | null = null;
  let rapierLoading = false;
  let rapierFailed = false;
  let initializedPile = false;
  const pShoes: PhysicsShoe[] = [];
  const fallbackShoes: {
    rig: ShoeRig;
    vy: number;
    y: number;
    targetY: number;
  }[] = [];
  let lastDropNonce = roostStore.getState().dropExtraShoeNonce;

  const spawnShoe = (idx: number, yStart = 2.6) => {
    const spec = SHOES[idx % SHOES.length];
    const rig = buildShoeRig(spec, "light");
    rig.root.scale.setScalar(0.85);
    scene.add(rig.root);

    const x = (Math.random() - 0.5) * 2.4;
    const z = (Math.random() - 0.5) * 0.9 + 0.3;

    if (!RAPIER || !world || rapierFailed) {
      rig.root.position.set(x, yStart, z);
      rig.root.rotation.set(
        (Math.random() - 0.5) * 0.5,
        Math.random() * Math.PI * 2,
        (Math.random() - 0.5) * 0.5
      );
      fallbackShoes.push({
        rig,
        vy: 0,
        y: yStart,
        targetY: -0.22 + (idx % 4) * 0.14,
      });
      return;
    }

    const qRot = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        (Math.random() - 0.5) * 0.5,
        Math.random() * Math.PI * 2,
        (Math.random() - 0.5) * 0.5
      )
    );
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(x, yStart, z)
      .setRotation({ x: qRot.x, y: qRot.y, z: qRot.z, w: qRot.w });
    const body = world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(0.38, 0.18, 0.13)
      .setRestitution(0.28)
      .setFriction(0.75);
    world.createCollider(colliderDesc, body);
    pShoes.push({ rig, body });
  };

  const initRapier = async () => {
    if (rapierLoading || RAPIER || rapierFailed) return;
    rapierLoading = true;
    try {
      const mod = await import("@dimforge/rapier3d-compat");
      await mod.init();
      RAPIER = mod;
      world = new mod.World({ x: 0, y: -9.81, z: 0 });

      // Floor collider
      world.createCollider(
        mod.ColliderDesc.cuboid(10, 0.2, 10).setTranslation(0, -0.55, 0)
      );
      // Back wall (ROOST letters) collider
      world.createCollider(
        mod.ColliderDesc.cuboid(3.5, 1.5, 0.25).setTranslation(0, 0.5, -0.55)
      );
    } catch {
      rapierFailed = true;
    }
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let grabbed: PhysicsShoe | null = null;

  const onPointerDown = (ndcX: number, ndcY: number) => {
    if (!world || !RAPIER) return false;
    pointer.set(ndcX, ndcY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(
      pShoes.map((p) => p.rig.root),
      true
    );
    if (hits.length > 0) {
      let obj: THREE.Object3D | null = hits[0].object;
      while (obj && obj.parent !== scene) obj = obj.parent;
      const found = pShoes.find((p) => p.rig.root === obj);
      if (found) {
        grabbed = found;
        grabbed.body.wakeUp();
        return true;
      }
    }
    // Tapped floor -> bounce everything upward
    pShoes.forEach((p) => {
      p.body.wakeUp();
      p.body.applyImpulse(
        {
          x: (Math.random() - 0.5) * 0.4,
          y: 0.75 + Math.random() * 0.4,
          z: (Math.random() - 0.5) * 0.4,
        },
        true
      );
    });
    return true;
  };

  const onPointerMove = (ndcX: number, ndcY: number) => {
    if (!grabbed) return;
    const worldX = ndcX * 2.5;
    const worldY = Math.max(0.05, (ndcY + 0.3) * 1.8);
    const pos = grabbed.body.translation();
    grabbed.body.setLinvel(
      {
        x: (worldX - pos.x) * 8,
        y: (worldY - pos.y) * 8,
        z: (0.2 - pos.z) * 6,
      },
      true
    );
  };

  const onPointerUp = () => {
    grabbed = null;
  };

  const resize = (w: number, h: number) => {
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    camera.position.z = w < h ? 6.6 : 5.2;
  };

  const update = (dt: number, q: number) => {
    if (Math.abs(q) < 1.5 && !RAPIER && !rapierLoading && !rapierFailed) {
      void initRapier();
    }

    if (
      ((RAPIER && world) || rapierFailed) &&
      Math.abs(q) < 0.85 &&
      !initializedPile
    ) {
      initializedPile = true;
      SHOES.forEach((_, idx) => {
        spawnShoe(idx, 1.8 + idx * 0.28);
      });
    }

    const nonce = roostStore.getState().dropExtraShoeNonce;
    if (nonce !== lastDropNonce) {
      lastDropNonce = nonce;
      spawnShoe(Math.floor(Math.random() * SHOES.length), 3.0);
    }

    if (world && !rapierFailed && Math.abs(q) < 1.1) {
      try {
        world.step();
        pShoes.forEach((p) => {
          const t = p.body.translation();
          const r = p.body.rotation();
          p.rig.root.position.set(t.x, t.y - 0.14, t.z);
          p.rig.root.quaternion.set(r.x, r.y, r.z, r.w);
        });
      } catch {
        rapierFailed = true;
      }
    }

    if (fallbackShoes.length > 0) {
      fallbackShoes.forEach((fs) => {
        if (fs.y > fs.targetY || fs.vy > 0) {
          fs.vy -= 9.8 * dt;
          fs.y += fs.vy * dt;
          if (fs.y <= fs.targetY) {
            fs.y = fs.targetY;
            fs.vy = Math.abs(fs.vy) > 0.6 ? -fs.vy * 0.25 : 0;
          }
          fs.rig.root.position.y = fs.y;
        }
      });
    }
  };

  return {
    id: 7,
    name: "Nest",
    scene,
    camera,
    update,
    resize,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}

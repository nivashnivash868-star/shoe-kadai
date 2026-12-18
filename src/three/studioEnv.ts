import * as THREE from "three";

let cachedEnv: THREE.Texture | null = null;
let cachedGrain: THREE.CanvasTexture | null = null;

/**
 * Generates a procedural photo-studio environment map for crisp shoe reflections.
 */
export function getStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  if (cachedEnv) return cachedEnv;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x16161a);

  const softboxMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const warmPanelMat = new THREE.MeshBasicMaterial({ color: 0xffe8d6 });
  const coolPanelMat = new THREE.MeshBasicMaterial({ color: 0xd8ebff });

  // Overhead softbox
  const topBox = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), softboxMat);
  topBox.position.set(0, 6, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Left key strip
  const leftBox = new THREE.Mesh(new THREE.PlaneGeometry(6, 10), warmPanelMat);
  leftBox.position.set(-7, 2, 3);
  leftBox.lookAt(0, 0, 0);
  envScene.add(leftBox);

  // Right fill strip
  const rightBox = new THREE.Mesh(new THREE.PlaneGeometry(6, 10), coolPanelMat);
  rightBox.position.set(7, 2, -2);
  rightBox.lookAt(0, 0, 0);
  envScene.add(rightBox);

  // Floor bounce
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: 0x55555a })
  );
  floorBounce.position.set(0, -5, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  const rt = pmrem.fromScene(envScene, 0.04);
  cachedEnv = rt.texture;
  pmrem.dispose();
  return cachedEnv;
}

/**
 * Shared tiled leather grain bump map so close-ups stay crisp.
 */
export function getLeatherGrainTexture(): THREE.CanvasTexture {
  if (cachedGrain) return cachedGrain;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 110 + Math.floor(Math.random() * 48);
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // Subtle pebble cells
  ctx.strokeStyle = "rgba(70,70,70,0.22)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 2 + Math.random() * 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  cachedGrain = tex;
  return tex;
}

/**
 * Standard studio key + fill lights for every white room.
 */
export function addStudioLights(scene: THREE.Scene): THREE.DirectionalLight {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8d5ce, 1.15);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff9f2, 1.85);
  key.position.set(2.5, 5.2, 3.8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 16;
  const d = 2.8;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0005;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xe8f0ff, 0.65);
  rim.position.set(-3.5, 2.5, -3);
  scene.add(rim);

  return key;
}

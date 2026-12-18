import * as THREE from "three";

export interface RoomContext {
  renderer: THREE.WebGLRenderer;
  envMap: THREE.Texture;
}

export interface RoomModule {
  id: number;
  name: string;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (
    dt: number,
    q: number,
    localProgress: number,
    time: number
  ) => void;
  resize: (width: number, height: number) => void;
  onPointerDown?: (ndcX: number, ndcY: number) => boolean;
  onPointerMove?: (ndcX: number, ndcY: number) => void;
  onPointerUp?: () => void;
  getShoeDockScreenPos?: () => { x: number; y: number; scale: number };
}

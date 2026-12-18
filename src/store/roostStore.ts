"use client";

import { useSyncExternalStore } from "react";
import { SHOES, type ShoeSize } from "@/data/shoes";

export const SCREEN_NAMES = [
  "Pick",
  "Look",
  "Line",
  "Walk",
  "Ball",
  "Portraits",
  "Stories",
  "Nest",
] as const;

export type ScreenName = (typeof SCREEN_NAMES)[number];

export interface BagItem {
  shoeId: string;
  size: ShoeSize;
  qty: number;
}

export interface PackingRequest {
  id: number;
  shoeId: string;
  size: ShoeSize;
  sourceScreen: number;
}

export interface RoostState {
  selectedShoeIndex: number;
  selectedSize: ShoeSize;
  activeScreen: number; // 0..7
  scrollProgress: number; // continuous 0..7+
  bag: BagItem[];
  bagOpen: boolean;
  lookExploded: boolean;
  lookLayerIndex: number; // 0..4
  ballFilter: string;
  ballZoomed: boolean;
  ballPickedShoeId: string | null;
  activePortraitId: string | null;
  activeStoryIndex: number;
  storyFlipped: boolean;
  preloaderDone: boolean;
  packingRequest: PackingRequest | null;
  packingBusy: boolean;
  dropExtraShoeNonce: number;
}

const initialState: RoostState = {
  selectedShoeIndex: 0, // Cardinal
  selectedSize: 8,
  activeScreen: 0,
  scrollProgress: 0,
  bag: [],
  bagOpen: false,
  lookExploded: true,
  lookLayerIndex: 0,
  ballFilter: "Everything",
  ballZoomed: false,
  ballPickedShoeId: null,
  activePortraitId: null,
  activeStoryIndex: 0,
  storyFlipped: false,
  preloaderDone: false,
  packingRequest: null,
  packingBusy: false,
  dropExtraShoeNonce: 0,
};

let state: RoostState = { ...initialState };
const listeners = new Set<() => void>();
let packNonce = 1;

function emit() {
  for (const l of listeners) l();
}

export const roostStore = {
  getState(): RoostState {
    return state;
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setSelectedShoe(index: number) {
    const wrapped = ((index % SHOES.length) + SHOES.length) % SHOES.length;
    if (wrapped === state.selectedShoeIndex) return;
    state = { ...state, selectedShoeIndex: wrapped };
    emit();
  },
  setSelectedShoeById(id: string) {
    const idx = SHOES.findIndex((s) => s.id === id);
    if (idx >= 0) this.setSelectedShoe(idx);
  },
  setSelectedSize(size: ShoeSize) {
    if (size === state.selectedSize) return;
    state = { ...state, selectedSize: size };
    emit();
  },
  setScrollState(scrollProgress: number, activeScreen: number) {
    if (
      Math.abs(scrollProgress - state.scrollProgress) < 0.0001 &&
      activeScreen === state.activeScreen
    ) {
      return;
    }
    state = { ...state, scrollProgress, activeScreen };
    emit();
  },
  setLookExploded(exploded: boolean) {
    if (exploded === state.lookExploded) return;
    state = { ...state, lookExploded: exploded };
    emit();
  },
  setLookLayerIndex(idx: number) {
    const clamped = Math.max(0, Math.min(4, idx));
    if (clamped === state.lookLayerIndex) return;
    state = { ...state, lookLayerIndex: clamped };
    emit();
  },
  setBallFilter(filter: string) {
    if (filter === state.ballFilter) return;
    state = { ...state, ballFilter: filter, ballPickedShoeId: null };
    emit();
  },
  setBallZoomed(zoomed: boolean) {
    if (zoomed === state.ballZoomed) return;
    state = {
      ...state,
      ballZoomed: zoomed,
      ballPickedShoeId: zoomed ? state.ballPickedShoeId : null,
    };
    emit();
  },
  setBallPickedShoeId(id: string | null) {
    if (id === state.ballPickedShoeId) return;
    state = { ...state, ballPickedShoeId: id };
    emit();
  },
  setActivePortraitId(id: string | null) {
    if (id === state.activePortraitId) return;
    state = { ...state, activePortraitId: id };
    emit();
  },
  setActiveStoryIndex(idx: number) {
    const clamped = Math.max(0, Math.min(5, idx));
    if (clamped === state.activeStoryIndex) return;
    state = { ...state, activeStoryIndex: clamped, storyFlipped: false };
    emit();
  },
  setStoryFlipped(flipped: boolean) {
    if (flipped === state.storyFlipped) return;
    state = { ...state, storyFlipped: flipped };
    emit();
  },
  setPreloaderDone(done: boolean) {
    if (done === state.preloaderDone) return;
    state = { ...state, preloaderDone: done };
    emit();
  },
  setBagOpen(open: boolean) {
    if (open === state.bagOpen) return;
    state = { ...state, bagOpen: open };
    emit();
  },
  triggerPack(shoeId: string, size: ShoeSize, sourceScreen: number) {
    state = {
      ...state,
      packingRequest: {
        id: packNonce++,
        shoeId,
        size,
        sourceScreen,
      },
      packingBusy: true,
    };
    emit();
  },
  finishPack(shoeId: string, size: ShoeSize) {
    const existing = state.bag.find(
      (b) => b.shoeId === shoeId && b.size === size
    );
    const nextBag = existing
      ? state.bag.map((b) =>
          b.shoeId === shoeId && b.size === size ? { ...b, qty: b.qty + 1 } : b
        )
      : [...state.bag, { shoeId, size, qty: 1 }];
    state = {
      ...state,
      bag: nextBag,
      packingBusy: false,
      packingRequest: null,
    };
    emit();
  },
  updateBagQty(shoeId: string, size: ShoeSize, delta: number) {
    const nextBag = state.bag
      .map((b) =>
        b.shoeId === shoeId && b.size === size
          ? { ...b, qty: b.qty + delta }
          : b
      )
      .filter((b) => b.qty > 0);
    state = { ...state, bag: nextBag };
    emit();
  },
  clearBag() {
    state = { ...state, bag: [] };
    emit();
  },
  triggerDropExtraShoe() {
    state = { ...state, dropExtraShoeNonce: state.dropExtraShoeNonce + 1 };
    emit();
  },
};

export function useRoostStore<T>(selector: (s: RoostState) => T): T {
  return useSyncExternalStore(
    roostStore.subscribe,
    () => selector(roostStore.getState()),
    () => selector(initialState)
  );
}

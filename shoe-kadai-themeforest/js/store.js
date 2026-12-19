/* ==========================================================================
   Shoe Kadai — ThemeForest UI Kit: Lightweight Reactive Store
   ========================================================================== */

import { SHOES } from "./data.js";

const listeners = new Set();

export const store = {
  selectedShoeIndex: 0,
  selectedSize: 8,
  activeScreen: 0,
  scrollProgress: 0,
  lookExploded: true,
  lookLayerIndex: 0,
  ballFilter: "Everything",
  ballZoomed: false,
  activeStoryIndex: 0,
  storyFlipped: false,
  bag: [],
  bagOpen: false,

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  emit() {
    for (const fn of listeners) fn(this);
  },

  setSelectedShoe(index) {
    const wrapped = ((index % SHOES.length) + SHOES.length) % SHOES.length;
    if (wrapped === this.selectedShoeIndex) return;
    this.selectedShoeIndex = wrapped;
    this.emit();
  },

  setSelectedSize(size) {
    this.selectedSize = size;
    this.emit();
  },

  setScrollState(p, active) {
    if (Math.abs(p - this.scrollProgress) < 0.0001 && active === this.activeScreen) return;
    this.scrollProgress = p;
    this.activeScreen = active;
    this.emit();
  },

  addToBag(shoeId, size) {
    const item = this.bag.find((b) => b.shoeId === shoeId && b.size === size);
    if (item) item.qty += 1;
    else this.bag.push({ shoeId, size, qty: 1 });
    this.emit();
  },

  updateBagQty(shoeId, size, delta) {
    this.bag = this.bag
      .map((b) => (b.shoeId === shoeId && b.size === size ? { ...b, qty: b.qty + delta } : b))
      .filter((b) => b.qty > 0);
    this.emit();
  },

  clearBag() {
    this.bag = [];
    this.emit();
  }
};

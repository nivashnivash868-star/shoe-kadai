/* ==========================================================================
   Shoe Kadai — ThemeForest UI Kit: Screen Overlays & Bag Drawer
   ========================================================================== */

import { SHOES, SHOE_SIZES, STORIES } from "./data.js";
import { store } from "./store.js";

export function initUIInteractions(scrollToScreen) {
  // Pick Dots
  const dotsWrap = document.getElementById("sk-pick-dots");
  SHOES.forEach((s, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sk-pick-dot";
    btn.style.background = s.colors.sun;
    btn.ariaLabel = s.name;
    btn.addEventListener("click", () => store.setSelectedShoe(idx));
    dotsWrap?.appendChild(btn);
  });

  document.getElementById("sk-pick-prev")?.addEventListener("click", () => {
    store.setSelectedShoe(store.selectedShoeIndex - 1);
  });
  document.getElementById("sk-pick-next")?.addEventListener("click", () => {
    store.setSelectedShoe(store.selectedShoeIndex + 1);
  });
  document.getElementById("sk-pick-shop")?.addEventListener("click", () => {
    scrollToScreen(1);
  });

  // Size rows (Look & Line)
  const renderSizeRows = () => {
    document.querySelectorAll("[data-size-row]").forEach((row) => {
      row.innerHTML = "";
      const packOnClick = row.dataset.pack === "true";
      SHOE_SIZES.forEach((sz) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `sk-size-circle ${store.selectedSize === sz ? "is-active" : ""}`;
        b.textContent = String(sz);
        b.addEventListener("click", () => {
          store.setSelectedSize(sz);
          if (packOnClick) {
            store.addToBag(SHOES[store.selectedShoeIndex].id, sz);
          }
        });
        row.appendChild(b);
      });
    });
  };

  document.getElementById("sk-look-add")?.addEventListener("click", () => {
    store.addToBag(SHOES[store.selectedShoeIndex].id, store.selectedSize);
  });

  document.getElementById("sk-look-toggle")?.addEventListener("click", () => {
    store.lookExploded = !store.lookExploded;
    store.emit();
  });

  // Stories controls
  document.getElementById("sk-story-prev")?.addEventListener("click", () => {
    store.activeStoryIndex = Math.max(0, store.activeStoryIndex - 1);
    store.storyFlipped = false;
    store.emit();
  });
  document.getElementById("sk-story-next")?.addEventListener("click", () => {
    store.activeStoryIndex = Math.min(STORIES.length - 1, store.activeStoryIndex + 1);
    store.storyFlipped = false;
    store.emit();
  });
  document.getElementById("sk-story-flip")?.addEventListener("click", () => {
    store.storyFlipped = !store.storyFlipped;
    store.emit();
  });
  document.getElementById("sk-story-close")?.addEventListener("click", () => {
    store.storyFlipped = false;
    store.emit();
  });

  // Bag Drawer
  const bagBackdrop = document.getElementById("sk-bag-backdrop");
  document.getElementById("sk-bag-open")?.addEventListener("click", () => {
    store.bagOpen = true;
    store.emit();
  });
  document.getElementById("sk-bag-close")?.addEventListener("click", () => {
    store.bagOpen = false;
    store.emit();
  });
  document.getElementById("sk-bag-checkout")?.addEventListener("click", () => {
    store.clearBag();
    alert("Order placed! (Shoe Kadai ThemeForest Demo)");
  });

  document.getElementById("sk-nest-top")?.addEventListener("click", () => scrollToScreen(0));

  // Horizontal trackpad/wheel switch on Pick & Line
  let cooldown = 0;
  window.addEventListener(
    "wheel",
    (e) => {
      if (store.activeScreen !== 0 && store.activeScreen !== 2) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 10) {
        const now = performance.now();
        if (now - cooldown < 260) return;
        cooldown = now;
        store.setSelectedShoe(store.selectedShoeIndex + (e.deltaX > 0 ? 1 : -1));
      }
    },
    { passive: true }
  );

  function syncUI() {
    const shoe = SHOES[store.selectedShoeIndex];
    const kicker = document.getElementById("sk-pick-kicker");
    const headline = document.getElementById("sk-pick-headline");
    const shopBtn = document.getElementById("sk-pick-shop");
    const pickPrice = document.getElementById("sk-pick-price");

    if (kicker) kicker.textContent = `${shoe.name.toUpperCase()} ${shoe.cut.toUpperCase()}`;
    if (headline) {
      headline.innerHTML = `${shoe.headline[0]}<br>${shoe.headline[1]}`;
      headline.style.color = shoe.colors.headline;
    }
    if (shopBtn) {
      shopBtn.textContent = `Shop ${shoe.name}`;
      shopBtn.style.background = shoe.colors.sun;
    }
    if (pickPrice) pickPrice.textContent = shoe.priceFormatted;

    document.querySelectorAll(".sk-pick-dot").forEach((d, idx) => {
      d.classList.toggle("is-active", idx === store.selectedShoeIndex);
    });

    const lookTitle = document.getElementById("sk-look-title");
    const lookDesc = document.getElementById("sk-look-desc");
    const lookPrice = document.getElementById("sk-look-price");
    const lookSizeTag = document.getElementById("sk-look-size-num");
    const lookToggle = document.getElementById("sk-look-toggle");

    if (lookTitle) lookTitle.textContent = shoe.name;
    if (lookDesc) lookDesc.textContent = shoe.line;
    if (lookPrice) lookPrice.textContent = shoe.priceFormatted;
    if (lookSizeTag) lookSizeTag.textContent = String(store.selectedSize);
    if (lookToggle) lookToggle.textContent = store.lookExploded ? "Snap it shut" : "Open it up";

    const linePrice = document.getElementById("sk-line-price");
    const lineDesc = document.getElementById("sk-line-desc");
    if (linePrice) linePrice.textContent = shoe.priceFormatted;
    if (lineDesc) lineDesc.textContent = shoe.line;

    // Stories
    const st = STORIES[store.activeStoryIndex];
    const stTitle = document.getElementById("sk-story-title");
    const stSheet = document.getElementById("sk-story-sheet");
    const stSheetTitle = document.getElementById("sk-story-sheet-title");
    const stSheetBody = document.getElementById("sk-story-sheet-body");
    if (stTitle) stTitle.textContent = st.title;
    if (stSheet) {
      stSheet.hidden = !store.storyFlipped;
      stSheet.style.background = st.paperColor;
    }
    if (stSheetTitle) stSheetTitle.textContent = st.title;
    if (stSheetBody) stSheetBody.innerHTML = st.body.map((p) => `<p style="margin-bottom:10px">${p}</p>`).join("");

    // Bag
    const count = store.bag.reduce((s, b) => s + b.qty, 0);
    const bagCountEl = document.getElementById("sk-bag-count");
    if (bagCountEl) bagCountEl.textContent = String(count);
    if (bagBackdrop) bagBackdrop.hidden = !store.bagOpen;

    const bagItemsEl = document.getElementById("sk-bag-items");
    const bagTotalEl = document.getElementById("sk-bag-total");
    if (bagItemsEl && bagTotalEl) {
      let total = 0;
      bagItemsEl.innerHTML = store.bag.length
        ? ""
        : `<p style="color:var(--sk-muted);font-size:14px">Your bag is empty.</p>`;
      store.bag.forEach((b) => {
        const sp = SHOES.find((x) => x.id === b.shoeId) || SHOES[0];
        total += sp.price * b.qty;
        const row = document.createElement("div");
        row.className = "sk-bag-item";
        row.innerHTML = `<div><strong>${sp.name}</strong><div style="font-size:12px;color:var(--sk-muted)">Size ${b.size} · ${sp.priceFormatted}</div></div><div>× ${b.qty}</div>`;
        bagItemsEl.appendChild(row);
      });
      bagTotalEl.textContent = `₹${total.toLocaleString("en-IN")}`;
    }

    renderSizeRows();
  }

  store.subscribe(syncUI);
  syncUI();
}

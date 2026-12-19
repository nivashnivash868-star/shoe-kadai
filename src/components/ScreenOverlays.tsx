"use client";

import { useEffect, useRef, useState } from "react";
import { SHOES, SHOE_SIZES, getShoeById } from "@/data/shoes";
import { PORTRAITS } from "@/data/portraits";
import { STORIES } from "@/data/stories";
import { roostStore, useRoostStore } from "@/store/roostStore";

const LOOK_LAYERS = [
  {
    name: "Upper",
    desc: "The part you see. Stitched to take a beating.",
    pos: { left: "3.5vw", top: "33vh" },
  },
  {
    name: "Sock",
    desc: "The soft bit. It's all your foot ever touches.",
    pos: { right: "3.5vw", top: "45vh", align: "right" as const },
  },
  {
    name: "Footbed",
    desc: "Takes each step: heel, then ball, then toes.",
    pos: { left: "3.5vw", top: "53vh" },
  },
  {
    name: "Springs",
    desc: "Squash when you land. Push when you leave.",
    pos: { right: "3.5vw", top: "63vh", align: "right" as const },
  },
  {
    name: "Sole",
    desc: "Rubber tread. It holds on so you can let go.",
    pos: { left: "3.5vw", top: "73vh" },
  },
];

const BALL_FILTERS = ["Everything", "Boots", "High", "Low", "Under ₹12,000"];

export default function ScreenOverlays({
  onScrollToScreen,
}: {
  onScrollToScreen: (idx: number) => void;
}) {
  const selectedShoeIndex = useRoostStore((s) => s.selectedShoeIndex);
  const selectedSize = useRoostStore((s) => s.selectedSize);
  const activeScreen = useRoostStore((s) => s.activeScreen);
  const lookExploded = useRoostStore((s) => s.lookExploded);
  const lookLayerIndex = useRoostStore((s) => s.lookLayerIndex);
  const ballFilter = useRoostStore((s) => s.ballFilter);
  const ballZoomed = useRoostStore((s) => s.ballZoomed);
  const ballPickedShoeId = useRoostStore((s) => s.ballPickedShoeId);
  const activePortraitId = useRoostStore((s) => s.activePortraitId);
  const activeStoryIndex = useRoostStore((s) => s.activeStoryIndex);
  const storyFlipped = useRoostStore((s) => s.storyFlipped);
  const packingBusy = useRoostStore((s) => s.packingBusy);

  const [emailText, setEmailText] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const shoe = SHOES[selectedShoeIndex];
  const activePortrait = PORTRAITS.find((p) => p.id === activePortraitId);
  const activeStory = STORIES[activeStoryIndex];

  // Keyboard & horizontal scroll/trackpad navigation across screens
  const wheelCooldownRef = useRef(0);
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const screen = roostStore.getState().activeScreen;
      if (screen !== 0 && screen !== 2) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 10) {
        const now = performance.now();
        if (now - wheelCooldownRef.current < 280) return;
        wheelCooldownRef.current = now;
        roostStore.setSelectedShoe(
          roostStore.getState().selectedShoeIndex + (e.deltaX > 0 ? 1 : -1)
        );
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight") {
        if (activeScreen === 0 || activeScreen === 2) {
          roostStore.setSelectedShoe(roostStore.getState().selectedShoeIndex + 1);
        }
      } else if (e.key === "ArrowLeft") {
        if (activeScreen === 0 || activeScreen === 2) {
          roostStore.setSelectedShoe(roostStore.getState().selectedShoeIndex - 1);
        }
      } else if (e.key === "Escape") {
        roostStore.setBagOpen(false);
        roostStore.setBallPickedShoeId(null);
        roostStore.setBallZoomed(false);
        roostStore.setActivePortraitId(null);
        roostStore.setStoryFlipped(false);
      } else if (e.key === "+" || e.key === "=") {
        if (activeScreen === 4) roostStore.setBallZoomed(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeScreen]);

  // Horizontal swipe on Pick for phones
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  return (
    <div className="roost-scroll-container">
      {/* 0. PICK */}
      <section
        data-screen-index={0}
        className="screen-section"
        onTouchStart={(e) => {
          swipeStart.current = {
            x: e.touches[0].clientX,
            y: e.touches[0].clientY,
          };
        }}
        onTouchEnd={(e) => {
          if (!swipeStart.current) return;
          const dx = e.changedTouches[0].clientX - swipeStart.current.x;
          const dy = e.changedTouches[0].clientY - swipeStart.current.y;
          swipeStart.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            roostStore.setSelectedShoe(
              selectedShoeIndex + (dx < 0 ? 1 : -1)
            );
          }
        }}
      >
        <div className="screen-overlay">
          <div className="pick-left">
            <div className="pick-kicker">
              {shoe.name.toUpperCase()} {shoe.cut.toUpperCase()}
            </div>
            <h1
              className="pick-headline"
              style={{ color: shoe.colors.headline }}
            >
              {shoe.headline[0]}
              <br />
              {shoe.headline[1]}
            </h1>
            <div className="pick-cta-row">
              <button
                type="button"
                className="pick-shop-btn"
                style={{ background: shoe.colors.sun }}
                onClick={() => onScrollToScreen(1)}
              >
                Shop {shoe.name}
              </button>
              <span className="pick-price">{shoe.priceFormatted}</span>
            </div>
          </div>

          <div className="pick-bottom">
            <button
              type="button"
              className="pick-arrow"
              aria-label="Previous shoe"
              onClick={() => roostStore.setSelectedShoe(selectedShoeIndex - 1)}
            >
              ←
            </button>
            <div className="pick-dots" role="tablist" aria-label="Choose shoe">
              {SHOES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === selectedShoeIndex}
                  aria-label={s.name}
                  className={`pick-dot ${idx === selectedShoeIndex ? "is-active" : ""}`}
                  style={{ background: s.colors.sun, color: s.colors.sun }}
                  onClick={() => roostStore.setSelectedShoe(idx)}
                />
              ))}
            </div>
            <button
              type="button"
              className="pick-arrow"
              aria-label="Next shoe"
              onClick={() => roostStore.setSelectedShoe(selectedShoeIndex + 1)}
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* 1. LOOK (Sticky hold) */}
      <section data-screen-index={1} className="screen-section screen-section--look">
        <div className="screen-sticky">
          <div className="screen-overlay">
            <div className="look-grid">
              <div className="look-header">
                <h2 className="look-title">{shoe.name}</h2>
                <p className="look-desc">{shoe.line}</p>
              </div>

              <div className="look-buy">
                <div className="look-price">{shoe.priceFormatted}</div>
                <div className="size-row">
                  {SHOE_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`size-circle ${selectedSize === sz ? "is-active" : ""}`}
                      onClick={() => roostStore.setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="look-add-btn"
                  onClick={() =>
                    roostStore.triggerPack(shoe.id, selectedSize, 1)
                  }
                >
                  <span>{packingBusy ? "PACKING..." : "ADD TO BAG"}</span>
                  <span className="size-tag">
                    Size <strong>{selectedSize}</strong>
                  </span>
                </button>
              </div>

              {/* Leader arrows SVG */}
              <svg className="look-arrows-svg" viewBox="0 0 1000 600" preserveAspectRatio="none">
                {lookExploded && (
                  <g stroke="#141416" strokeWidth="1.6" fill="none" opacity="0.85">
                    <path d="M 185 210 Q 305 210 385 182" />
                    <path d="M 815 280 Q 685 280 600 258" />
                    <path d="M 185 335 Q 305 335 395 318" />
                    <path d="M 815 395 Q 685 395 595 372" />
                    <path d="M 185 455 Q 305 455 392 422" />
                  </g>
                )}
              </svg>

              {/* Five layer callouts */}
              {LOOK_LAYERS.map((layer, idx) => (
                <div
                  key={layer.name}
                  className={`look-callout ${lookLayerIndex === idx ? "is-active" : ""}`}
                  style={{
                    ...layer.pos,
                    textAlign: layer.pos.align === "right" ? "right" : "left",
                    opacity: lookExploded ? 1 : 0.15,
                  }}
                >
                  <div className="look-callout-name">{layer.name}</div>
                  <div className="look-callout-desc">{layer.desc}</div>
                </div>
              ))}

              <div className="look-actions-bottom">
                <button
                  type="button"
                  className="pill-btn pill-btn--outline"
                  onClick={() => roostStore.setLookExploded(!lookExploded)}
                >
                  {lookExploded ? "Snap it shut" : "Open it up"}
                </button>
                <button
                  type="button"
                  className="pill-btn pill-btn--outline"
                  onClick={() => onScrollToScreen(2)}
                >
                  Drop another
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LINE */}
      <section data-screen-index={2} className="screen-section">
        <div className="screen-overlay">
          <div className="line-bottom">
            <div className="line-left">
              <div className="line-price">{shoe.priceFormatted}</div>
              <div className="line-hint">
                Tap your size and we&apos;ll box it up.
              </div>
              <div className="size-row">
                {SHOE_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`size-circle ${selectedSize === sz ? "is-active" : ""}`}
                    onClick={() => {
                      roostStore.setSelectedSize(sz);
                      roostStore.triggerPack(shoe.id, sz, 2);
                    }}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="line-right">
              <div className="line-desc">{shoe.line}</div>
              <div
                className="line-dial"
                role="slider"
                aria-label="Select shoe along rail"
                aria-valuemin={0}
                aria-valuemax={SHOES.length - 1}
                aria-valuenow={selectedShoeIndex}
                tabIndex={0}
              >
                {Array.from({ length: 39 }).map((_, i) => {
                  const mappedIdx = Math.round((i / 38) * (SHOES.length - 1));
                  const isMajor = i % 3 === 0;
                  const isActive =
                    Math.round((selectedShoeIndex / (SHOES.length - 1)) * 38) === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Jump to ${SHOES[mappedIdx].name}`}
                      className={`line-dial-tick ${isMajor ? "is-major" : ""} ${
                        isActive ? "is-active" : ""
                      }`}
                      onClick={() => roostStore.setSelectedShoe(mappedIdx)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WALK (Sticky hold) */}
      <section data-screen-index={3} className="screen-section screen-section--walk">
        <div className="screen-sticky">
          <div className="screen-overlay">
            <div className="walk-bottom">
              <div className="walk-caption">
                Nobody in them yet.
                <br />
                Keep scrolling, they&apos;ll keep walking.
              </div>
              <button
                type="button"
                className="pill-btn pill-btn--outline"
                onClick={() =>
                  roostStore.setSelectedShoe(selectedShoeIndex + 1)
                }
              >
                Pick another pair
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. BALL */}
      <section data-screen-index={4} className="screen-section">
        <div className="screen-overlay">
          <div className="ball-overlay-bottom">
            {ballPickedShoeId && (
              <div className="ball-picked-card">
                <div style={{ fontWeight: 800, fontSize: 18 }}>
                  {getShoeById(ballPickedShoeId).name} ·{" "}
                  {getShoeById(ballPickedShoeId).priceFormatted}
                </div>
                <div className="size-row">
                  {SHOE_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`size-circle ${selectedSize === sz ? "is-active" : ""}`}
                      onClick={() => roostStore.setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() =>
                      roostStore.triggerPack(ballPickedShoeId, selectedSize, 4)
                    }
                  >
                    Buy now
                  </button>
                  <button
                    type="button"
                    className="pill-btn pill-btn--outline"
                    onClick={() => roostStore.setBallPickedShoeId(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            <div className="ball-pill-bar">
              {BALL_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`pill-btn ${ballFilter === f ? "" : "pill-btn--outline"}`}
                  style={{ padding: "7px 14px", fontSize: 12 }}
                  onClick={() => roostStore.setBallFilter(f)}
                >
                  {f}
                </button>
              ))}
              <button
                type="button"
                className="pill-btn"
                style={{ padding: "7px 16px", fontSize: 12 }}
                onClick={() => roostStore.setBallZoomed(!ballZoomed)}
              >
                {ballZoomed ? "Step back" : "Step closer"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PORTRAITS */}
      <section data-screen-index={5} className="screen-section">
        <div className="screen-overlay">
          <div className="portraits-top">
            <h2 className="portraits-title">Family portraits</h2>
            <p className="portraits-sub">
              Tap a frame to walk inside it.
            </p>
          </div>

          {activePortrait && (
            <div className="portraits-detail">
              <div className="portraits-fact-card">
                <h3 className="font-condensed" style={{ fontSize: 28, marginBottom: 6 }}>
                  {activePortrait.birdName}
                </h3>
                <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--muted)" }}>
                  {activePortrait.fact}
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => {
                    roostStore.setSelectedShoeById(activePortrait.shoeId);
                    roostStore.setActivePortraitId(null);
                    onScrollToScreen(1);
                  }}
                >
                  Shop {getShoeById(activePortrait.shoeId).name}
                </button>
                <button
                  type="button"
                  className="pill-btn pill-btn--outline"
                  onClick={() => roostStore.setActivePortraitId(null)}
                >
                  Back to the wall
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. STORIES (Sticky hold) */}
      <section data-screen-index={6} className="screen-section screen-section--stories">
        <div className="screen-sticky">
          <div className="screen-overlay">
            <div className="stories-header">
              <div className="stories-kicker">Kept in a shoebox</div>
              <h2 className="stories-title">{activeStory.title}</h2>
            </div>

            {storyFlipped && (
              <div
                className="stories-back-sheet"
                style={{ background: activeStory.paperColor }}
              >
                <h3>{activeStory.title}</h3>
                {activeStory.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
                <button
                  type="button"
                  className="pill-btn"
                  style={{ marginTop: 8 }}
                  onClick={() => roostStore.setStoryFlipped(false)}
                >
                  See the photo
                </button>
              </div>
            )}

            <div className="stories-controls">
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="pill-btn pill-btn--outline"
                  onClick={() =>
                    roostStore.setActiveStoryIndex(activeStoryIndex - 1)
                  }
                  disabled={activeStoryIndex === 0}
                >
                  Prev
                </button>
                <button
                  type="button"
                  className="pill-btn pill-btn--outline"
                  onClick={() =>
                    roostStore.setActiveStoryIndex(activeStoryIndex + 1)
                  }
                  disabled={activeStoryIndex === STORIES.length - 1}
                >
                  Next
                </button>
              </div>

              <button
                type="button"
                className="pill-btn"
                onClick={() => roostStore.setStoryFlipped(!storyFlipped)}
              >
                {storyFlipped ? "See the photo" : "Read the back"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. NEST */}
      <section data-screen-index={7} className="screen-section">
        <div className="screen-overlay">
          <div className="nest-top">
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                type="button"
                className="pill-btn interactive"
                onClick={() => roostStore.triggerDropExtraShoe()}
              >
                Drop another
              </button>
              <a
                href="/downloads/shoe-kadai-themeforest.zip"
                download="shoe-kadai-themeforest.zip"
                className="pill-btn pill-btn--outline interactive"
              >
                Download UI (.zip)
              </a>
            </div>
            <button
              type="button"
              className="pill-btn pill-btn--outline interactive"
              onClick={() => onScrollToScreen(0)}
            >
              Back to the top
            </button>
          </div>

          <div className="nest-bottom">
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
                New birds, by post
              </div>
              {subscribed ? (
                <div style={{ fontSize: 13, fontWeight: 600 }}>
                  Thanks — we&apos;ll send word when a new bird lands.
                </div>
              ) : (
                <form
                  className="nest-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (emailText.trim()) setSubscribed(true);
                  }}
                >
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="nest-input"
                    value={emailText}
                    onChange={(e) => setEmailText(e.target.value)}
                  />
                  <button type="submit" className="pill-btn">
                    Send
                  </button>
                </form>
              )}
            </div>

            <div className="nest-credits">
              <strong>Shoe Kadai</strong> is a demo 3D shoe shop. Nothing is sold.
              Built with Next.js, React, three.js, GSAP, Lenis, and Rapier.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

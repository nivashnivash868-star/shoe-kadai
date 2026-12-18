"use client";

import { useState } from "react";
import { getShoeById } from "@/data/shoes";
import { roostStore, useRoostStore } from "@/store/roostStore";

export default function BagDrawer() {
  const bagOpen = useRoostStore((s) => s.bagOpen);
  const bag = useRoostStore((s) => s.bag);
  const [checkedOut, setCheckedOut] = useState(false);

  if (!bagOpen) return null;

  const total = bag.reduce((sum, item) => {
    const spec = getShoeById(item.shoeId);
    return sum + spec.price * item.qty;
  }, 0);

  return (
    <div
      className="bag-backdrop"
      onClick={() => {
        setCheckedOut(false);
        roostStore.setBagOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="bag-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2 className="font-condensed" style={{ fontSize: 32 }}>
            Your bag
          </h2>
          <button
            type="button"
            className="pill-btn pill-btn--outline"
            onClick={() => {
              setCheckedOut(false);
              roostStore.setBagOpen(false);
            }}
          >
            Close
          </button>
        </div>

        <div className="bag-items">
          {bag.length === 0 ? (
            <p style={{ color: "var(--muted)", marginTop: 24, fontSize: 14 }}>
              {checkedOut
                ? "Order placed! (Shoe Kadai is a demo shop — nothing was charged.)"
                : "No shoes packed yet. Tap any size on Look, Line or Ball to box one up."}
            </p>
          ) : (
            bag.map((item) => {
              const spec = getShoeById(item.shoeId);
              return (
                <div key={`${item.shoeId}-${item.size}`} className="bag-item">
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        background: spec.colors.main,
                        display: "inline-block",
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>
                        {spec.name}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        Size {item.size} · {spec.priceFormatted}
                      </div>
                    </div>
                  </div>
                  <div className="bag-qty-ctrl">
                    <button
                      type="button"
                      className="bag-qty-btn"
                      aria-label={`Remove one ${spec.name}`}
                      onClick={() =>
                        roostStore.updateBagQty(item.shoeId, item.size, -1)
                      }
                    >
                      −
                    </button>
                    <span style={{ fontWeight: 700, minWidth: 18, textAlign: "center" }}>
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      className="bag-qty-btn"
                      aria-label={`Add one ${spec.name}`}
                      onClick={() =>
                        roostStore.updateBagQty(item.shoeId, item.size, 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div
          style={{
            borderTop: "1px solid rgba(20,20,22,0.12)",
            paddingTop: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            <span>Total</span>
            <span>₹{total.toLocaleString("en-IN")}</span>
          </div>
          <button
            type="button"
            className="pill-btn"
            style={{ width: "100%", padding: "14px 20px", fontSize: 15 }}
            disabled={bag.length === 0}
            onClick={() => {
              roostStore.clearBag();
              setCheckedOut(true);
            }}
          >
            Check out
          </button>
        </div>
      </div>
    </div>
  );
}

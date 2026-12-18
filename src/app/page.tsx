"use client";

import { useCallback, useRef } from "react";
import RoostCanvas, { type RoostCanvasHandle } from "@/components/RoostCanvas";
import Preloader from "@/components/Preloader";
import WireNav from "@/components/WireNav";
import ScreenOverlays from "@/components/ScreenOverlays";
import BagDrawer from "@/components/BagDrawer";

export default function HomePage() {
  const canvasHandleRef = useRef<RoostCanvasHandle | null>(null);

  const handleReady = useCallback((handle: RoostCanvasHandle) => {
    canvasHandleRef.current = handle;
  }, []);

  const scrollToScreen = useCallback((idx: number) => {
    canvasHandleRef.current?.scrollToScreen(idx);
  }, []);

  return (
    <main>
      <RoostCanvas onReady={handleReady} />
      <Preloader />
      <WireNav onSelectScreen={scrollToScreen} />
      <ScreenOverlays onScrollToScreen={scrollToScreen} />
      <BagDrawer />
    </main>
  );
}

import React, { useRef } from 'react';
import { SIMULATOR_CONFIG } from '../data';
const { statusBarHeight, zIndexStatusBar } = SIMULATOR_CONFIG.framework;
import { SystemShadeService } from '../SystemShadeService';
import type { ShadePanelKind } from '../types';
import { realNow } from '../TimeService';

/**
 * A thin, invisible catcher at the top edge to detect
 * System shade gesture with finger-tracking pull-down:
 * - Tracks finger position smoothly as you drag
 * - Opens/closes based on final drag position (>40% = open)
 */
export const TopEdgeShadeGestureCatcher: React.FC = () => {
  const activeRef = useRef(false);
  const startRef = useRef<{
    x: number;
    y: number;
    t: number;
    kind: ShadePanelKind;
    pid: number;
    containerHeight: number;
  } | null>(null);

  const HEIGHT = statusBarHeight + 8;
  const MIN_DURATION_MS = 10;
  // If drag > 40% of screen height, snap open; otherwise close
  const SNAP_OPEN_THRESHOLD = 0.35;
  // Minimum px drag before we start tracking (avoids accidental micro-drags)
  const MIN_DRAG_PX = 8;

  const getContainerHeight = (): number => {
    // Use the closest mobile simulator container or fallback to window height
    const el = document.querySelector('[data-mobile-viewport]') as HTMLElement;
    return el?.clientHeight || window.innerHeight;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (SystemShadeService.isOpen()) return;

    activeRef.current = true;
    const kind: ShadePanelKind = 'control';
    const containerHeight = getContainerHeight();
    startRef.current = { x: e.clientX, y: e.clientY, t: realNow(), kind, pid: e.pointerId, containerHeight };
    try {
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const end = () => {
    activeRef.current = false;
    startRef.current = null;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeRef.current || !startRef.current) return;
    if (startRef.current.pid !== e.pointerId) return;

    const dt = realNow() - startRef.current.t;
    const dy = e.clientY - startRef.current.y;

    if (dt < MIN_DURATION_MS || dy < MIN_DRAG_PX) return;

    // Calculate progress as fraction of container height (0 to 1)
    const progress = Math.min(1, Math.max(0, dy / startRef.current.containerHeight));
    SystemShadeService.setDragProgress(progress, startRef.current.kind);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeRef.current || !startRef.current) return;
    if (startRef.current.pid !== e.pointerId) return;

    const dy = e.clientY - startRef.current.y;
    const dt = realNow() - startRef.current.t;
    const progress = dy / startRef.current.containerHeight;

    // Check velocity for quick flick gesture
    const velocity = dt > 0 ? (dy / dt) : 0; // px/ms

    if (progress >= SNAP_OPEN_THRESHOLD || velocity > 0.8) {
      // Snap open
      SystemShadeService.open(startRef.current.kind);
    } else {
      // Snap closed
      SystemShadeService.close();
    }
    end();
  };

  const onPointerCancel = () => {
    if (startRef.current) {
      SystemShadeService.close();
    }
    end();
  };

  return (
    <div
      data-no-clipboard="true"
      className="fixed top-0 left-0 w-full touch-none"
      style={{
        height: `${HEIGHT}px`,
        zIndex: zIndexStatusBar + 5,
        backgroundColor: 'transparent',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    />
  );
};

export default TopEdgeShadeGestureCatcher;

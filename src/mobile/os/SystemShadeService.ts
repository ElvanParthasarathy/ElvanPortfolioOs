import type { ShadePanelKind, SystemShadeSnapshot } from './types';
import { BackDispatcher } from './BackDispatcher';
import { createVolatileOsStore } from './createOsStore';
import { KeyboardService } from './keyboard/KeyboardService';
import { TextSelectionService } from './TextSelectionService';

const base = createVolatileOsStore<SystemShadeSnapshot>('shade', {
  open: false,
  kind: 'notifications',
  dragProgress: null,
});

export const SystemShadeService = {
  getState: base.getState,

  subscribe(listener: (state: SystemShadeSnapshot) => void): () => void {
    listener(base.getState());
    return base.subscribe(listener);
  },

  isOpen(): boolean {
    return base.getState().open;
  },

  /** Set drag progress (0–1) for finger-tracking pull-down. null = not dragging. */
  setDragProgress(progress: number | null, kind?: ShadePanelKind): void {
    const state = base.getState();
    const k = kind ?? state.kind;
    base.setState({ ...state, kind: k, dragProgress: progress }, true);
  },

  open(kind: ShadePanelKind): void {
    KeyboardService.hide();
    TextSelectionService.hideSelectionMenu();

    const state = base.getState();
    if (state.open && state.kind === kind && state.dragProgress === null) return;
    base.setState({ open: true, kind, dragProgress: null }, true);
  },

  close(): void {
    const state = base.getState();
    if (!state.open && state.dragProgress === null) return;
    base.setState({ ...state, open: false, dragProgress: null }, true);
  },

  toggle(kind: ShadePanelKind): void {
    const state = base.getState();
    if (state.open && state.kind === kind) {
      SystemShadeService.close();
      return;
    }
    SystemShadeService.open(kind);
  },
};

if (typeof window !== 'undefined') {
  BackDispatcher.register('shade.dismiss', () => {
    if (!SystemShadeService.isOpen()) return false;
    SystemShadeService.close();
    return true;
  }, 800);
}

export default SystemShadeService;

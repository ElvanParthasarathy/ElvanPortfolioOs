import type { AppManifest } from '../types/manifest';
import { now as timeNow } from '../TimeService';
import { getLocale } from '../locale';
import { resolveCdnUrl } from '../utils/cdn';
import launcherDefaults from './defaults.json';
import {
  LAUNCHER_LAYOUT_VERSION,
  type LauncherGrid,
  type LauncherFolder,
  type LauncherItem,
  type LauncherLayout,
  type LauncherPlacement,
  type LauncherScreen,
  type LauncherWallpaper,
} from './types';

export const DEFAULT_LAUNCHER_GRID: LauncherGrid = { columns: 4, rows: 6 };

export type LauncherWallpaperChoice = {
  id: string;
  labelZh: string;
  labelEn: string;
  isDark: boolean;
  wallpaper: LauncherWallpaper;
};

const launcherDefaultsData = launcherDefaults as any;
const EMPTY_WALLPAPER: LauncherWallpaper = { kind: 'image', imageUrl: '' };

function normalizeWallpaper(raw: any, fallback: LauncherWallpaper = EMPTY_WALLPAPER): LauncherWallpaper {
  if (!raw || typeof raw !== 'object') return fallback;
  if (raw.kind === 'image' && typeof raw.imageUrl === 'string' && raw.imageUrl) {
    // launcher 数据已带 themes/、wallpapers/ 顶级路径，不传 prefix
    return { kind: 'image', imageUrl: resolveCdnUrl(raw.imageUrl) };
  }
  return fallback;
}

function normalizeWallpaperChoices(raw: any): LauncherWallpaperChoice[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const wallpaper = normalizeWallpaper(item?.wallpaper);
      if (!item || typeof item !== 'object') return null;
      if (typeof item.id !== 'string' || !item.id) return null;
      if (typeof item.labelZh !== 'string' || !item.labelZh) return null;
      if (typeof item.labelEn !== 'string' || !item.labelEn) return null;
      if (!wallpaper.imageUrl) return null;
      return {
        id: item.id,
        labelZh: item.labelZh,
        labelEn: item.labelEn,
        isDark: item.isDark === true,
        wallpaper,
      };
    })
    .filter((item): item is LauncherWallpaperChoice => item !== null);
}

export const DEFAULT_WALLPAPER_CHOICES: LauncherWallpaperChoice[] = normalizeWallpaperChoices(
  launcherDefaultsData.wallpaperChoices,
);

export const DEFAULT_WALLPAPER: LauncherWallpaper = normalizeWallpaper(
  launcherDefaultsData.wallpaper,
  DEFAULT_WALLPAPER_CHOICES[0]?.wallpaper ?? EMPTY_WALLPAPER,
);

function getDefaultFolderName(): string {
  return getLocale() === 'en' ? 'Folder' : '文件夹';
}

function makeId(prefix: string): string {
  const cryptoAny = globalThis.crypto as any;
  if (cryptoAny?.randomUUID) return `${prefix}_${cryptoAny.randomUUID()}`;
  return `${prefix}_${timeNow().toString(16)}_${Math.random().toString(16).slice(2)}`;
}

function keyOfPlacement(p: Pick<LauncherPlacement, 'cellX' | 'cellY'>): string {
  return `${p.cellX},${p.cellY}`;
}

type Occupancy = boolean[][];

function createOccupancy(grid: LauncherGrid): Occupancy {
  return Array.from({ length: grid.rows }, () => Array.from({ length: grid.columns }, () => false));
}

function canPlace(occ: Occupancy, grid: LauncherGrid, x: number, y: number, spanX: number, spanY: number): boolean {
  if (spanX < 1 || spanY < 1) return false;
  if (x < 0 || y < 0) return false;
  if (x + spanX > grid.columns) return false;
  if (y + spanY > grid.rows) return false;
  for (let dy = 0; dy < spanY; dy++) {
    for (let dx = 0; dx < spanX; dx++) {
      if (occ[y + dy]?.[x + dx]) return false;
    }
  }
  return true;
}

function occupy(occ: Occupancy, x: number, y: number, spanX: number, spanY: number): void {
  for (let dy = 0; dy < spanY; dy++) {
    for (let dx = 0; dx < spanX; dx++) {
      if (occ[y + dy] && typeof occ[y + dy][x + dx] === 'boolean') occ[y + dy][x + dx] = true;
    }
  }
}

function buildOccupancyFromPlacements(grid: LauncherGrid, placements: LauncherPlacement[]): Occupancy {
  const occ = createOccupancy(grid);
  for (const p of placements) {
    if (!canPlace(occ, grid, p.cellX, p.cellY, p.spanX, p.spanY)) continue;
    occupy(occ, p.cellX, p.cellY, p.spanX, p.spanY);
  }
  return occ;
}

function findVacantCell(grid: LauncherGrid, occ: Occupancy, spanX: number, spanY: number): { cellX: number; cellY: number } | null {
  for (let y = grid.rows - spanY; y >= 0; y--) {
    for (let x = 0; x <= grid.columns - spanX; x++) {
      if (canPlace(occ, grid, x, y, spanX, spanY)) return { cellX: x, cellY: y };
    }
  }
  return null;
}

function isValidAppIdFromRegistry(appId: string, registry: AppManifest[]): boolean {
  return registry.some(a => a.id === appId);
}

function createAppItem(appId: string): LauncherItem {
  return { id: makeId(`app_${appId}`), kind: 'app', appId };
}

function createWidgetItem(widgetType: 'clock' | 'weather'): LauncherItem {
  return { id: makeId(`widget_${widgetType}`), kind: 'widget', widgetType };
}

function normalizeGrid(raw: any): LauncherGrid {
  if (!raw || typeof raw !== 'object') return DEFAULT_LAUNCHER_GRID;
  const columns = Math.max(1, Math.floor(raw.columns ?? DEFAULT_LAUNCHER_GRID.columns));
  const rows = Math.max(1, Math.floor(raw.rows ?? DEFAULT_LAUNCHER_GRID.rows));
  return { columns, rows };
}

export function alignLayoutToUserRequirements(layout: LauncherLayout, appRegistry: AppManifest[]): LauncherLayout {
  // Desired Hotseat App IDs
  const desiredHotseatAppIds = ['about-me', 'resume', 'contact-me'];

  // All valid app manifests
  const validAppIds = appRegistry.map(a => a.id).filter(id => isValidAppIdFromRegistry(id, appRegistry));

  // Initialize new items and placements
  const items: Record<string, LauncherItem> = {};
  const hotseat: LauncherPlacement[] = [];

  // 1) Populate hotseat placements for desired hotseat apps
  desiredHotseatAppIds.forEach((appId, index) => {
    if (validAppIds.includes(appId)) {
      const appItem = createAppItem(appId);
      items[appItem.id] = appItem;
      hotseat.push({
        itemId: appItem.id,
        container: 'hotseat',
        cellX: index,
        cellY: 0,
        spanX: 1,
        spanY: 1,
      });
    }
  });

  // 2) Separate workspace apps
  // Screen 1: All apps except terminal, portfolio legacy, and hotseat apps
  // Screen 2: Only terminal app and portfolio legacy app
  const screen1AppIds = validAppIds.filter(id => id !== 'terminal' && id !== 'portfolio' && !desiredHotseatAppIds.includes(id));
  const screen2AppIds = validAppIds.filter(id => id === 'terminal' || id === 'portfolio');

  const grid = layout.grid || DEFAULT_LAUNCHER_GRID;
  
  // Placements for Screen 1
  const screen1Placements: LauncherPlacement[] = [];
  const occ1 = buildOccupancyFromPlacements(grid, screen1Placements);
  for (const appId of screen1AppIds) {
    const pos = findVacantCell(grid, occ1, 1, 1);
    if (!pos) break;
    const appItem = createAppItem(appId);
    items[appItem.id] = appItem;
    screen1Placements.push({
      itemId: appItem.id,
      container: 'workspace',
      screenId: 'screen_1',
      cellX: pos.cellX,
      cellY: pos.cellY,
      spanX: 1,
      spanY: 1,
    });
    occupy(occ1, pos.cellX, pos.cellY, 1, 1);
  }

  // Placements for Screen 2
  const screen2Placements: LauncherPlacement[] = [];
  const occ2 = buildOccupancyFromPlacements(grid, screen2Placements);
  for (const appId of screen2AppIds) {
    const pos = findVacantCell(grid, occ2, 1, 1);
    if (!pos) break;
    const appItem = createAppItem(appId);
    items[appItem.id] = appItem;
    screen2Placements.push({
      itemId: appItem.id,
      container: 'workspace',
      screenId: 'screen_2',
      cellX: pos.cellX,
      cellY: pos.cellY,
      spanX: 1,
      spanY: 1,
    });
    occupy(occ2, pos.cellX, pos.cellY, 1, 1);
  }

  const screens: LauncherScreen[] = [
    { id: 'screen_1', placements: screen1Placements },
    { id: 'screen_2', placements: screen2Placements },
  ];

  const wallpaper = layout.wallpaper || DEFAULT_WALLPAPER;

  return {
    version: LAUNCHER_LAYOUT_VERSION,
    grid,
    screens,
    hotseat,
    items,
    folders: {},
    wallpaper,
    hiddenApps: [],
  };
}

export function buildDefaultLauncherLayout(appRegistry: AppManifest[]): LauncherLayout {
  const grid = normalizeGrid(launcherDefaults.grid);
  const wallpaper = normalizeWallpaper(launcherDefaultsData.wallpaper, DEFAULT_WALLPAPER);
  const baseLayout: LauncherLayout = {
    version: LAUNCHER_LAYOUT_VERSION,
    grid,
    screens: [],
    hotseat: [],
    items: {},
    folders: {},
    wallpaper,
    hiddenApps: [],
  };
  return alignLayoutToUserRequirements(baseLayout, appRegistry);
}


export function normalizeLauncherLayout(layout: LauncherLayout, appRegistry: AppManifest[]): LauncherLayout {
  const grid: LauncherGrid = {
    columns: Math.max(1, Math.floor(layout.grid?.columns ?? DEFAULT_LAUNCHER_GRID.columns)),
    rows: Math.max(1, Math.floor(layout.grid?.rows ?? DEFAULT_LAUNCHER_GRID.rows)),
  };

  const items: Record<string, LauncherItem> = { ...(layout.items ?? {}) };

  // 1) Drop invalid app items (removed from registry)
  for (const [id, item] of Object.entries(items)) {
    if (item.kind === 'app') {
      if (!isValidAppIdFromRegistry(item.appId, appRegistry)) {
        delete items[id];
      }
    }
  }

  const seenItemIds = new Set<string>();

  const normalizePlacement = (p: LauncherPlacement, screenId?: string): LauncherPlacement | null => {
    if (!p || typeof p !== 'object') return null;
    if (!p.itemId || typeof p.itemId !== 'string') return null;
    if (!items[p.itemId]) return null;

    // Ensure no duplicate placements of the same itemId (keep first)
    if (seenItemIds.has(p.itemId)) return null;
    seenItemIds.add(p.itemId);

    const spanX = Math.max(1, Math.floor(p.spanX ?? 1));
    const spanY = Math.max(1, Math.floor(p.spanY ?? 1));
    const cellX = Math.max(0, Math.floor(p.cellX ?? 0));
    const cellY = Math.max(0, Math.floor(p.cellY ?? 0));

    const base: LauncherPlacement = {
      itemId: p.itemId,
      container: p.container === 'hotseat' ? 'hotseat' : 'workspace',
      cellX,
      cellY,
      spanX,
      spanY,
    };

    if (base.container === 'workspace') {
      base.screenId = screenId ?? p.screenId;
    }

    return base;
  };

  const screens: LauncherScreen[] = Array.isArray(layout.screens) ? layout.screens : [];
  const normalizedScreens: LauncherScreen[] = [];
  for (const s of screens) {
    const id = typeof s?.id === 'string' && s.id ? s.id : makeId('screen');
    const rawPlacements = Array.isArray(s?.placements) ? s.placements : [];
    const placements: LauncherPlacement[] = [];
    for (const p of rawPlacements) {
      const np = normalizePlacement(p, id);
      if (!np) continue;
      if (np.container !== 'workspace') continue;
      np.screenId = id;
      placements.push(np);
    }
    normalizedScreens.push({ id, placements });
  }
  if (normalizedScreens.length === 0) {
    normalizedScreens.push({ id: 'screen_1', placements: [] });
  }

  const normalizedHotseat: LauncherPlacement[] = [];
  const rawHotseat = Array.isArray(layout.hotseat) ? layout.hotseat : [];
  for (const p of rawHotseat) {
    const np = normalizePlacement(p);
    if (!np) continue;
    if (np.container !== 'hotseat') continue;
    np.cellY = 0;
    np.spanX = 1;
    np.spanY = 1;
    // Keep within a reasonable range; UI can decide actual max
    np.cellX = Math.max(0, Math.min(7, np.cellX));
    delete (np as any).screenId;
    normalizedHotseat.push(np);
  }

  // 2) Fix collisions inside each screen by pushing items forward to next vacant cell.
  const fixScreenPlacements = (screenPlacements: LauncherPlacement[]) => {
    const occ = createOccupancy(grid);
    const fixed: LauncherPlacement[] = [];

    // Stable order: sort by y, then x
    const sorted = [...screenPlacements].sort((a, b) => {
      if (a.cellY !== b.cellY) return a.cellY - b.cellY;
      return a.cellX - b.cellX;
    });

    for (const p of sorted) {
      const spanX = Math.min(grid.columns, Math.max(1, p.spanX));
      const spanY = Math.min(grid.rows, Math.max(1, p.spanY));
      let cellX = Math.min(grid.columns - 1, Math.max(0, p.cellX));
      let cellY = Math.min(grid.rows - 1, Math.max(0, p.cellY));

      if (!canPlace(occ, grid, cellX, cellY, spanX, spanY)) {
        const pos = findVacantCell(grid, occ, spanX, spanY);
        if (!pos) continue; // no space
        cellX = pos.cellX;
        cellY = pos.cellY;
      }
      occupy(occ, cellX, cellY, spanX, spanY);
      fixed.push({ ...p, cellX, cellY, spanX, spanY });
    }
    return fixed;
  };

  const collisionFixedScreens = normalizedScreens.map(s => ({
    ...s,
    placements: fixScreenPlacements(s.placements),
  }));

  // 3) Wallpaper fallback
  const wallpaper = normalizeWallpaper((layout as any).wallpaper, DEFAULT_WALLPAPER);

  const foldersRaw = (layout.folders && typeof layout.folders === 'object') ? layout.folders : {};
  const folders: Record<string, LauncherFolder> = {};
  for (const [folderId, fAny] of Object.entries(foldersRaw as any)) {
    if (!folderId || typeof folderId !== 'string') continue;
    if (!fAny || typeof fAny !== 'object') continue;
    const name = typeof (fAny as any).name === 'string' && (fAny as any).name ? (fAny as any).name : getDefaultFolderName();
    const rawItems = Array.isArray((fAny as any).items) ? (fAny as any).items : [];
    const appIds = rawItems
      .filter((id: any) => typeof id === 'string' && isValidAppIdFromRegistry(id, appRegistry));
    folders[folderId] = {
      id: folderId,
      name,
      items: Array.from(new Set(appIds)),
    };
  }

  const hiddenApps = Array.isArray((layout as any).hiddenApps)
    ? (layout as any).hiddenApps.filter((id: any) => typeof id === 'string' && isValidAppIdFromRegistry(id, appRegistry))
    : [];

  return {
    version: LAUNCHER_LAYOUT_VERSION,
    grid,
    screens: collisionFixedScreens,
    hotseat: normalizedHotseat,
    items,
    folders,
    wallpaper,
    hiddenApps,
  };
}

export function reconcileLauncherLayoutWithRegistry(layout: LauncherLayout, appRegistry: AppManifest[]): LauncherLayout {
  const normalized = normalizeLauncherLayout(layout, appRegistry);
  return alignLayoutToUserRequirements(normalized, appRegistry);
}

export function getWorkspacePageLabel(currentIndex0: number, totalPages: number): string {
  const page = Math.max(1, Math.min(totalPages, currentIndex0 + 1));
  const total = Math.max(1, totalPages);
  return `第 ${page} 页共 ${total} 页`;
}

export function sortPlacementsReadingOrder(placements: LauncherPlacement[]): LauncherPlacement[] {
  return [...placements].sort((a, b) => {
    if (a.cellY !== b.cellY) return a.cellY - b.cellY;
    if (a.cellX !== b.cellX) return a.cellX - b.cellX;
    return a.itemId.localeCompare(b.itemId);
  });
}

export function placementsIndexByCell(placements: LauncherPlacement[]): Map<string, LauncherPlacement> {
  const m = new Map<string, LauncherPlacement>();
  for (const p of placements) {
    m.set(keyOfPlacement(p), p);
  }
  return m;
}

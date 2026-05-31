import type { AppId } from './types';
import type { AppIntentFilter, AppManifest } from './types/manifest';
import BroadcastBus, { ACTION_PACKAGE_ADDED, ACTION_PACKAGE_REMOVED } from './BroadcastBus';

type IntentQuery = { action: string; scheme?: string; type?: string };

let manifests: AppManifest[] = [];
let manifestMap = new Map<AppId, AppManifest>();
let packageNameMap = new Map<string, AppId>();
let aliasMap = new Map<string, AppId>();
let dirToAppIdMap = new Map<string, AppId>();

export const PackageManagerService = {
  getInstalledPackages(): readonly AppManifest[] {
    return manifests;
  },

  getPackageInfo(appId: AppId | string): AppManifest | undefined {
    return manifestMap.get(String(appId) as AppId);
  },

  isInstalled(appId: AppId | string): boolean {
    return manifestMap.has(String(appId) as AppId);
  },

  resolvePackageName(packageName: string): AppId | undefined {
    return packageNameMap.get(String(packageName ?? '').trim());
  },

  queryByAlias(name: string): AppId | undefined {
    return aliasMap.get(name);
  },

  queryIntentActivities(intent: IntentQuery): { appId: AppId; filter: AppIntentFilter }[] {
    return [];
  },

  resolveActivity(intent: IntentQuery): AppId | undefined {
    return undefined;
  },

  resolveActivityAll(intent: IntentQuery): AppId[] {
    return [];
  },

  get dirToAppId(): ReadonlyMap<string, AppId> {
    return dirToAppIdMap;
  },

  install(manifest: AppManifest, dirName?: string): void {
  },

  uninstall(appId: AppId | string): void {
  },
};

export default PackageManagerService;

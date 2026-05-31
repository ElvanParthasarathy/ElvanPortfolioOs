import React, { Suspense, lazy, type ComponentType } from 'react';
import { Loader2 } from 'lucide-react';
import type { AppId } from '../types';
import type { AppIntentFilter, AppManifest } from '../types/manifest';
import type { AppIconSource } from '../types/res';
import { osT } from '../i18n';
import { getLocale } from '../locale';
import PackageManagerService from '../PackageManagerService';
import { AppErrorBoundary } from '../components/AppErrorBoundary';
import { AppLaunchSplash } from '../components/AppLaunchSplash';
import desktopApps from '~/shared/configs/apps';

const ALLOWED_MOBILE_APPS = [
  "myfilesmobile",
  "chrome",
  "neram-student",
  "neram-admin",
  "resume",
  "about-me",
  "contact-me",
  "terminal"
];

// Map desktop apps to mobile AppManifest
export const APP_REGISTRY: AppManifest[] = desktopApps
  .filter((app) => ALLOWED_MOBILE_APPS.includes(app.id))
  .map((app) => ({
    id: app.id,
    packageName: `com.portfolio.${app.id}`,
    displayName: app.title,
    displayNameEn: app.title,
    version: '1.0.0',
    versionCode: 1,
    type: 'system',
    // Ensure the image path is absolute from the root if it doesn't start with http or /
    icon: (app.img.startsWith('http') || app.img.startsWith('/')) ? app.img : `/${app.img}`,
    iconBackground: '#ffffff', // Default icon background
    theme: {
      colors: {
        primary: '#007AFF',
        background: app.bgClassName?.includes('dark:bg-[') ? '#1e1e1e' : '#ffffff',
        textPrimary: '#000000',
        textSecondary: '#666666',
        statusBarForeground: 'dark',
      }
    },
  }));

export const AppLoadingFallback = () => (
  <div className="h-full w-full bg-white flex flex-col items-center justify-center gap-3">
    <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
    <span className="text-sm text-gray-400">{osT('加载中...')}</span>
  </div>
);

export const dirToAppId = new Map<string, string>();

const AppComponents: Record<string, any> = {};

export function hasAppComponent(appId: string): boolean {
  return APP_REGISTRY.some(app => app.id === appId);
}

export function isValidAppId(id: string): boolean {
  return APP_REGISTRY.some(app => app.id === id);
}

export function getAppManifest(appId: AppId): AppManifest | undefined {
  return APP_REGISTRY.find(app => app.id === appId);
}

export function resolveIntent(intent: {
  action: string;
  scheme?: string;
  type?: string;
}): { appId: AppId; filter: AppIntentFilter }[] {
  return [];
}

export function getAppIcon(appId: AppId): AppIconSource | undefined {
  return getAppManifest(appId)?.icon;
}

export function getLocalizedAppName(appId: AppId): string {
  const manifest = getAppManifest(appId);
  return manifest ? manifest.displayName : appId;
}

export function renderAppContent(appId: AppId): React.ReactNode {
  const desktopApp = desktopApps.find(app => app.id === appId);
  
  if (desktopApp && desktopApp.content) {
    return desktopApp.content;
  }
  
  return (
    <div className="h-full w-full bg-white flex flex-col items-center justify-center gap-4">
      <div className="text-xl text-gray-500">
        {appId} {osT('正在开发中...')}
      </div>
    </div>
  );
}

export const dataLoaderByAppId = new Map();
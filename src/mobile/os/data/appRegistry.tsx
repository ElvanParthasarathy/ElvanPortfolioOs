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
import MyFilesMobile from '~/features/system-apps/MyFilesMobile';

import { SFInfoCircleFill, SFDocumentFill, SFPersonCropCircleFill } from 'sf-symbols-lib';

const ALLOWED_MOBILE_APPS = [
  "chrome",
  "neram-student",
  "neram-admin",
  "resume",
  "about-me",
  "contact-me",
  "terminal",
  "elvan",
  "portfolio"
];

// Map desktop apps to mobile AppManifest
export const APP_REGISTRY: AppManifest[] = desktopApps
  .filter((app) => ALLOWED_MOBILE_APPS.includes(app.id))
  .map((app) => {
    let icon: any = (app.img.startsWith('http') || app.img.startsWith('/')) ? app.img : `/${app.img}`;
    let iconBackground = '#ffffff';
    let iconForeground = '#ffffff';

    if (app.id === 'about-me') {
      icon = SFInfoCircleFill;
      iconBackground = 'transparent';
      iconForeground = '#007AFF'; // iOS Blue
    } else if (app.id === 'resume') {
      icon = (props: any) => (
        <div style={{ width: props.size, height: props.size, borderRadius: '50%', backgroundColor: 'rgba(52, 199, 89, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <SFDocumentFill size={Math.round(props.size * 0.55)} color="#34C759" />
        </div>
      );
      iconBackground = 'transparent';
      iconForeground = 'transparent';
    } else if (app.id === 'contact-me') {
      icon = SFPersonCropCircleFill;
      iconBackground = 'transparent';
      iconForeground = '#FF3B30'; // iOS Red
    } else {
      iconForeground = '#000000'; // Default black for other apps if background is white
    }

    const displayName = app.title;

    return {
      id: app.id,
      packageName: `com.portfolio.${app.id}`,
      displayName: displayName,
      displayNameEn: displayName,
      version: '1.0.0',
      versionCode: 1,
      type: 'system',
      icon,
      iconBackground,
      iconForeground,
      theme: {
        colors: {
          primary: '#007AFF',
          background: app.bgClassName?.includes('dark:bg-[') ? '#1e1e1e' : '#ffffff',
          textPrimary: '#000000',
          textSecondary: '#666666',
          statusBarForeground: 'dark',
        }
      },
    };
  });

// MyFilesMobile - native mobile-only app (not from desktop config)
APP_REGISTRY.push({
  id: 'myfilesmobile',
  packageName: 'com.portfolio.myfilesmobile',
  displayName: 'My Files',
  displayNameEn: 'My Files',
  version: '1.0.0',
  versionCode: 1,
  type: 'system',
  icon: '/img/icons/image_processed.png',
  iconBackground: '#ffffff',
  iconForeground: '#000000',
  theme: {
    colors: {
      primary: '#007AFF',
      background: '#ffffff',
      textPrimary: '#000000',
      textSecondary: '#666666',
      statusBarForeground: 'dark',
    }
  },
});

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

import { MobileOSProvider } from '~/shared/contexts/MobileOSContext';

export function renderAppContent(appId: AppId): React.ReactNode {
  // Native mobile-only apps
  if (appId === 'myfilesmobile') return <MobileOSProvider value={true}><MyFilesMobile /></MobileOSProvider>;

  const desktopApp = desktopApps.find(app => app.id === appId);
  
  if (desktopApp && desktopApp.content) {
    return <MobileOSProvider value={true}>{desktopApp.content}</MobileOSProvider>;
  }
  
  return (
    <MobileOSProvider value={true}>
      <div className="h-full w-full bg-white flex flex-col items-center justify-center gap-4">
        <div className="text-xl text-gray-500">
          {appId} {osT('正在开发中...')}
        </div>
      </div>
    </MobileOSProvider>
  );
}

export const dataLoaderByAppId = new Map();
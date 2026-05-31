import { createContext, useContext } from 'react';

/**
 * Context that signals whether a component is rendered inside the mobile OS simulator.
 * Apps can use `useIsMobileOS()` to skip their own splash screens when the
 * mobile OS already provides one via AppLaunchSplash.
 */
const MobileOSContext = createContext(false);

export const MobileOSProvider = MobileOSContext.Provider;

export function useIsMobileOS(): boolean {
  return useContext(MobileOSContext);
}

# Neram Legacy V1 Integration Walkthrough

Neram Legacy V1 has been successfully integrated as a native-like application inside the macOS simulator environment.

## 🛠️ Integration Architecture

To avoid CSS styling collision and simplify loading, the React sub-app has been isolated and loaded dynamically through an `iframe` with native theme-synchronization, relative path assets loading, and custom container-width-based auto-scaling.

## 📋 Actions Completed

### 1. Relative Asset Compilations
We updated [vite.config.js](file:///d:/Projects/Portfolio/Projects/Neram%20Legacy%20V1/vite.config.js) in the sub-app repository to output relative asset paths instead of absolute paths:
```js
export default defineConfig({
  base: './', // added for subdirectory hosting
  plugins: [react()],
})
```

### 2. High-Performance Instant Theme Synchronization
We injected a same-origin parent window theme checker directly inside `<head>` in [index.html](file:///d:/Projects/Portfolio/Projects/Neram%20Legacy%20V1/index.html) so the sub-app instantly inherits the current theme status from the macOS desktop without any white flashes:
```html
<script>
  (function() {
    try {
      const root = document.documentElement;
      if (window.parent && window.parent !== window) {
        const parentRoot = window.parent.document.documentElement;
        const syncTheme = () => {
          root.classList.toggle('dark', parentRoot.classList.contains('dark'));
          root.classList.toggle('light', !parentRoot.classList.contains('dark'));
        };
        syncTheme();
        var obs = new MutationObserver(syncTheme);
        obs.observe(parentRoot, { attributes: true });
      }
    } catch(e) {}
  })();
</script>
```

We also updated [ThemeToggle.jsx](file:///d:/Projects/Portfolio/Projects/Neram%20Legacy%20V1/src/components/ThemeToggle.jsx) to:
- Automatically sync with parent document's theme via `MutationObserver`.
- Render `null` (hide the toggle button) when loaded inside the simulator to keep the UI clean.

### 3. Service Worker Clean Up
Aggressive Service Worker caching was disabled and unregistered inside [index.html](file:///d:/Projects/Portfolio/Projects/Neram%20Legacy%20V1/index.html) to prevent loading outdated assets inside the desktop environment:
```html
<script>
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(function(regs) {
      for (let reg of regs) {
        reg.unregister();
      }
    });
  }
</script>
```

### 4. Custom Iframe Component with Auto-Scaling
We created [NeramLegacyV1.tsx](file:///d:/Projects/Portfolio/src/components/apps/NeramLegacyV1.tsx) inside the main portfolio to frame the sub-app:
- Uses a `ResizeObserver` to calculate and apply a clean CSS `scale()` transformation when the window is resized below 600px.
- Integrates a premium glassmorphic splash loading screen.
- Synchronizes with the customized app icon.

### 5. Registered in System App Configuration
We imported and registered the application configuration inside [apps.tsx](file:///d:/Projects/Portfolio/src/configs/apps.tsx):
```tsx
import NeramLegacyV1 from "~/components/apps/NeramLegacyV1";

// registered inside apps array:
{
  id: "neram-legacy-v1",
  title: "Neram Legacy V1",
  desktop: true,
  width: 410,
  height: 760,
  minWidth: 320,
  minHeight: 400,
  show: false,
  max: true,
  img: "img/icons/neram-legacy-v1.png",
  content: <NeramLegacyV1 />,
}
```

## 🚀 Live Build and Test Result
- All assets compiled successfully in **3.12s**.
- Static files were fully copied and compiled into `/public/neram-v1`.
- The parent portfolio compiles clean and the live app runs perfectly without any issues.

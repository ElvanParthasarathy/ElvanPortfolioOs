# Elvan Portfolio OS

Welcome to Elvan OS — a custom web-based portfolio that feels like a real operating system. Most portfolio websites follow the same pattern—just scroll and view. I wanted to break that completely. Instead of a page, I built an experience. 

Rather than cloning macOS or Windows, I designed something that reflects my own taste: A fusion of One UI’s modern clarity, Windows-style structure, and fluid glassmorphism, all crafted into a unique interface. Built as a fully interactive Single Page Application using TypeScript and HTML, this project was heavily driven by prompt designing, allowing me to focus deeply on UI, UX, and interaction details.

## Project Overview

The core ambition of this project was to create a highly immersive dual-interface experience that adapts natively to the user's device. The architecture handles two completely different paradigms:

*   **Desktop Environment:** When accessed from a computer, the site loads a desktop OS that fuses One UI aesthetics with a Windows-style structure.
    *   **Boot Experience:** Custom boot and lock screens for a realistic OS startup feel.
    *   **Navigation:** Uses a bottom taskbar for launching apps and a desktop with shortcut icons.
    *   **Window Management:** Applications open in draggable, resizable windows that can overlap (Z-indexing), maximize, and minimize.
    *   **System Status:** A desktop-style system tray in the taskbar shows the date, time, and quick settings.
*   **Independent Mobile OS:** When accessed from a smartphone, the application completely bypasses the desktop UI and mounts a dedicated, independent Android/iOS hybrid mobile operating system. This is not just responsive design—it's an entirely distinct OS architecture.
    *   **Navigation:** Uses a touch-friendly home screen launcher and a swipable App Drawer instead of a desktop and taskbar.
    *   **Window Management:** Applications launch in full-screen mode without window borders, mimicking native mobile app behavior.
    *   **System Status:** A native-looking mobile status bar fixed at the top of the screen tracks time and simulates battery life. It also features a gesture-based pull-down notification shade for quick toggles.

## Dynamic Content and Admin Panel

To ensure the portfolio remains easy to update without touching the source code, I built a secure, hidden backend dashboard named "Nirvaagi OS." Secured via Firebase Authentication, this admin panel allows me to dynamically update the content of the portfolio, such as the "About Me" section and project links, which are then synced in real-time across the platform.

## 🏛️ A Digital Museum for Projects

Instead of simply linking to external websites or showing static screenshots, Elvan OS acts as a living, interactive digital museum for my work. My separated projects (such as **Neram**) are fully integrated directly into the OS. They are showcased with working, live data and preserved inside their own native OS windows—allowing visitors to fully experience the apps exactly as they were built.

**Technical Integration Detail:**
*   **Encapsulation via Iframes:** Each legacy project is compiled statically and served from the `public/` directory (e.g., `/neram/index.html`). The OS renders them inside a borderless `iframe` (`<iframe src="/neram/index.html" />`), creating perfect sandbox isolation without CSS/JS conflicts.
*   **Animated Splash Screens:** While the heavy iframe content loads in the background, Framer Motion displays a slick, native-feeling splash screen with the app's icon, dissolving smoothly once the iframe's `onLoad` event fires.
*   **Cross-Frame Theme Synchronization:** The wrapper component actively uses a `MutationObserver` to watch the iframe's DOM for dark-mode class changes. It then communicates back to the parent OS via `window.postMessage`, allowing the surrounding OS window chrome to react dynamically to the inner app's theme state.

## Built-in System Applications

The OS environment is populated with several custom-built utility applications to simulate a real operating system:

*   **File Manager:** An interactive file system to explore my resume, certifications, and live projects (like Neram).
*   **Chrome:** An in-OS browser simulation.
*   **Notes:** A rich text editor integrated using Milkdown and Tiptap.
*   **Terminal:** A functional command-line simulator.
*   **Settings:** An application dedicated to OS customization and configuration.

## Technical Stack

The project relies on a modern frontend stack to handle the complexity of the OS simulation:

*   **Core Framework:** React 18, TypeScript, Vite
*   **Styling Engine:** UnoCSS (Atomic CSS), TailwindCSS, SCSS
*   **State Management:** Zustand (split into modular slices for system processes, taskbar state, user preferences, and OS settings)
*   **Routing:** React Router DOM (v7)
*   **Backend & Database:** Firebase (Authentication, Realtime Database, Firestore)
*   **UI & Animation:** Framer Motion (for fluid system transitions and app opening animations), `react-rnd` (for the desktop window management), and Konsta UI (for native-feeling mobile components)
*   **Icons:** Material-UI Icons, Lucide React, React Icons, Iconify

## Architecture and Code Structure

The architecture is explicitly designed to handle multiple distinct environments within a single Single Page Application (SPA).

*   **Dual-OS Routing Engine (`src/app/index.tsx`):** Acts as the primary entry point. It detects the client's screen size and completely swaps the root OS component—conditionally loading either the dedicated Mobile OS stack or the Desktop stack (`<MainOS />`). This guarantees a true native feel for both platforms without mixing their logic.
*   **System Configuration (`src/shared/configs/apps.tsx`):** A central registry that defines the metadata for every application in the OS, including its icon, default window dimensions, permissions, and the corresponding React component.
*   **Desktop Window Manager (`src/core/pages/Desktop.tsx`):** Contains the custom logic for managing the window lifecycle. It tracks Z-indexes, handles maximize and minimize states using CSS transforms, and integrates with `react-rnd` for dragging.
*   **Mobile Services:** The mobile view relies on custom React Contexts (such as `BatteryManager`, `TimeService`, and `StatusBarService`) to manage and accurately simulate native mobile device states.

### Directory Layout

The `src` directory is organized modularly to completely separate the core OS systems from the individual frontend applications:

```text
src/
├── app/                  # Main entry points (index.tsx) and global stylesheets
├── core/                 # Desktop OS foundational building blocks
│   ├── desktop/          # Desktop view and wallpaper rendering
│   ├── dock/             # Bottom taskbar and pinned apps
│   ├── menus/            # Right-click context menus
│   ├── pages/            # Desktop window manager and Boot/Login screens
│   └── window/           # Core window wrapper (handles dragging & Z-indexing)
├── features/             # The standalone applications that run inside the OS
│   ├── admin/            # Tools and views for the hidden Nirvaagi dashboard
│   ├── portfolio/        # Personal information apps (About, Resume, Contact)
│   ├── projects/         # Digital Museum wrappers for separated legacy apps
│   └── system-apps/      # Built-in OS utilities (File Manager, Notes, Terminal)
├── mobile/               # The completely independent Mobile OS simulation
│   └── os/               # Mobile launchers, notification shades, and gestures
└── shared/               # Globally reused utilities
    ├── configs/          # Master app registry (apps.tsx) and configurations
    ├── contexts/         # Mobile-specific services (Battery, Time, etc.)
    └── stores/           # Zustand slices for global state management
```

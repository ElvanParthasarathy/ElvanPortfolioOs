# Elvan Portfolio OS

Welcome to the source code for my interactive portfolio. Rather than building a traditional static website, I designed this project to mimic a fully functional operating system directly within the browser. It serves as a dynamic environment to showcase my development skills, past projects, resume, and professional contact information.

## Project Overview

The core ambition of this project was to create a highly immersive dual-interface experience that adapts natively to the user's device:

*   **Desktop Environment:** When accessed from a computer, the site loads a hybrid desktop OS that blends design elements from macOS and Windows 11. It features a complete window management system with draggable and resizable windows, a taskbar/dock, a status bar, and desktop icons.
*   **Mobile Simulator:** When accessed from a smartphone, the application intelligently switches to a mobile OS simulator. This view includes mobile-specific paradigms like a gesture-based notification shade, a home screen launcher, and a mobile status bar tracking time and simulated battery life.

## Dynamic Content and Admin Panel

To ensure the portfolio remains easy to update without touching the source code, I built a secure, hidden backend dashboard named "Nirvaagi OS." Secured via Firebase Authentication, this admin panel allows me to dynamically update the content of the portfolio, such as the "About Me" section and project links, which are then synced in real-time across the platform.

## Built-in System Applications

The OS environment is populated with several custom-built utility applications to simulate a real operating system:

*   **File Manager:** A robust clone of native file explorers (like Finder or Windows Explorer).
*   **Chrome:** An in-OS browser simulation.
*   **Mozhika Notes:** A rich text editor integrated using Milkdown and Tiptap.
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

*   **Responsive Routing Engine (`src/app/index.tsx`):** Acts as the primary entry point. It detects the client's screen size and conditionally loads either the `<MobileSimulator />` or the `<MainOS />` component.
*   **System Configuration (`src/shared/configs/apps.tsx`):** A central registry that defines the metadata for every application in the OS, including its icon, default window dimensions, permissions, and the corresponding React component.
*   **Desktop Window Manager (`src/core/pages/Desktop.tsx`):** Contains the custom logic for managing the window lifecycle. It tracks Z-indexes, handles maximize and minimize states using CSS transforms, and integrates with `react-rnd` for dragging.
*   **Mobile Services:** The mobile view relies on custom React Contexts (such as `BatteryManager`, `TimeService`, and `StatusBarService`) to manage and accurately simulate native mobile device states.

### Directory Layout

The `src` directory is organized modularly to separate the core OS functionality from the individual applications:

*   `app/`: Main entry points and global styling configurations.
*   `core/`: The foundational building blocks of the desktop OS, including the taskbar (dock), context menus, Spotlight search, and the overarching window wrapper.
*   `features/`: The applications that run within the OS. These are grouped into logical categories:
    *   `admin/`: Tools for the Nirvaagi dashboard.
    *   `portfolio/`: Applications displaying personal information (About, Resume, Education, Contact).
    *   `projects/`: Modules showcasing legacy and current work via embedded components and iframes.
    *   `system-apps/`: The core OS utilities mentioned above (File Manager, Terminal, etc.).
*   `mobile/`: All specific logic, launchers, and gesture handlers for the mobile OS view.
*   `shared/`: Reusable utilities spanning the entire application, including configurations, Zustand stores, custom hooks, and Firebase initialization logic.

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import unocss from "unocss/vite";
import autoImport from "unplugin-auto-import/vite";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    unocss(),
    react(),
    autoImport({
      imports: ["react"],
      dts: "src/auto-imports.d.ts",
      dirs: ["src/shared/hooks", "src/shared/stores", "src/features/**", "src/core/**"]
    })
  ],
  resolve: {
    alias: {
      "~/": `${path.resolve(__dirname, "src")}/`
    }
  },
  optimizeDeps: {
    exclude: ['firebase/app', 'firebase/database', 'firebase/auth', 'firebase/analytics'],
    entries: ['src/**/*.{js,jsx,ts,tsx}']
  },
  server: {
    watch: {
      ignored: ['**/win11React-master/**']
    }
  }
});

// vite.config.ts
import { defineConfig } from "file:///D:/Projects/Portfolio/node_modules/vite/dist/node/index.js";
import react from "file:///D:/Projects/Portfolio/node_modules/@vitejs/plugin-react/dist/index.js";
import unocss from "file:///D:/Projects/Portfolio/node_modules/unocss/dist/vite.mjs";
import autoImport from "file:///D:/Projects/Portfolio/node_modules/unplugin-auto-import/dist/vite.js";
import path from "path";
var __vite_injected_original_dirname = "D:\\Projects\\Portfolio";
var vite_config_default = defineConfig({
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
      "~/": `${path.resolve(__vite_injected_original_dirname, "src")}/`
    }
  },
  optimizeDeps: {
    exclude: ["firebase/app", "firebase/database", "firebase/auth", "firebase/analytics"],
    entries: ["src/**/*.{js,jsx,ts,tsx}"]
  },
  server: {
    watch: {
      ignored: ["**/win11React-master/**"]
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJEOlxcXFxQcm9qZWN0c1xcXFxQb3J0Zm9saW9cIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkQ6XFxcXFByb2plY3RzXFxcXFBvcnRmb2xpb1xcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRDovUHJvamVjdHMvUG9ydGZvbGlvL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcbmltcG9ydCB1bm9jc3MgZnJvbSBcInVub2Nzcy92aXRlXCI7XG5pbXBvcnQgYXV0b0ltcG9ydCBmcm9tIFwidW5wbHVnaW4tYXV0by1pbXBvcnQvdml0ZVwiO1xuaW1wb3J0IHBhdGggZnJvbSBcInBhdGhcIjtcblxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XG4gIHBsdWdpbnM6IFtcbiAgICB1bm9jc3MoKSxcbiAgICByZWFjdCgpLFxuICAgIGF1dG9JbXBvcnQoe1xuICAgICAgaW1wb3J0czogW1wicmVhY3RcIl0sXG4gICAgICBkdHM6IFwic3JjL2F1dG8taW1wb3J0cy5kLnRzXCIsXG4gICAgICBkaXJzOiBbXCJzcmMvc2hhcmVkL2hvb2tzXCIsIFwic3JjL3NoYXJlZC9zdG9yZXNcIiwgXCJzcmMvZmVhdHVyZXMvKipcIiwgXCJzcmMvY29yZS8qKlwiXVxuICAgIH0pXG4gIF0sXG4gIHJlc29sdmU6IHtcbiAgICBhbGlhczoge1xuICAgICAgXCJ+L1wiOiBgJHtwYXRoLnJlc29sdmUoX19kaXJuYW1lLCBcInNyY1wiKX0vYFxuICAgIH1cbiAgfSxcbiAgb3B0aW1pemVEZXBzOiB7XG4gICAgZXhjbHVkZTogWydmaXJlYmFzZS9hcHAnLCAnZmlyZWJhc2UvZGF0YWJhc2UnLCAnZmlyZWJhc2UvYXV0aCcsICdmaXJlYmFzZS9hbmFseXRpY3MnXSxcbiAgICBlbnRyaWVzOiBbJ3NyYy8qKi8qLntqcyxqc3gsdHMsdHN4fSddXG4gIH0sXG4gIHNlcnZlcjoge1xuICAgIHdhdGNoOiB7XG4gICAgICBpZ25vcmVkOiBbJyoqL3dpbjExUmVhY3QtbWFzdGVyLyoqJ11cbiAgICB9XG4gIH1cbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUF1UCxTQUFTLG9CQUFvQjtBQUNwUixPQUFPLFdBQVc7QUFDbEIsT0FBTyxZQUFZO0FBQ25CLE9BQU8sZ0JBQWdCO0FBQ3ZCLE9BQU8sVUFBVTtBQUpqQixJQUFNLG1DQUFtQztBQU96QyxJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTO0FBQUEsSUFDUCxPQUFPO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixXQUFXO0FBQUEsTUFDVCxTQUFTLENBQUMsT0FBTztBQUFBLE1BQ2pCLEtBQUs7QUFBQSxNQUNMLE1BQU0sQ0FBQyxvQkFBb0IscUJBQXFCLG1CQUFtQixhQUFhO0FBQUEsSUFDbEYsQ0FBQztBQUFBLEVBQ0g7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLE9BQU87QUFBQSxNQUNMLE1BQU0sR0FBRyxLQUFLLFFBQVEsa0NBQVcsS0FBSyxDQUFDO0FBQUEsSUFDekM7QUFBQSxFQUNGO0FBQUEsRUFDQSxjQUFjO0FBQUEsSUFDWixTQUFTLENBQUMsZ0JBQWdCLHFCQUFxQixpQkFBaUIsb0JBQW9CO0FBQUEsSUFDcEYsU0FBUyxDQUFDLDBCQUEwQjtBQUFBLEVBQ3RDO0FBQUEsRUFDQSxRQUFRO0FBQUEsSUFDTixPQUFPO0FBQUEsTUFDTCxTQUFTLENBQUMseUJBQXlCO0FBQUEsSUFDckM7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K

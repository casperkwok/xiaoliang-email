import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  build: {
    // Increase the chunk size warning limit to 1000kb
    chunkSizeWarningLimit: 1000,
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks: {
          // React core
          "react-vendor": ["react", "react-dom"],

          // UI and icons
          "ui-vendor": ["react-icons", "@tailwindcss/typography"],

          // Internationalization
          "i18n-vendor": ["i18next", "react-i18next"],

          // Lark SDK
          "lark-vendor": ["@lark-base-open/js-sdk"],
        },
      },
    },
  },
});

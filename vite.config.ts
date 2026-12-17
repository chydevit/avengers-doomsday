import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      manifest: false,
      injectRegister: "script",
      registerType: "autoUpdate",
      workbox: {
        globPatterns: [
          "**/*.{js,css,html,woff2,webmanifest,png}",
          "*.webp",
          "*.jpg",
          "characters/*.webp",
          "frames/thumbs/*.webp",
          "cast/*-480.webp",
          "cast/*-466.webp",
        ],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/\.[^/]+$/],
        runtimeCaching: [
          {
            urlPattern:
              /^https?:\/\/[^/]+\/(?:wide|cast|wallpapers)\/[^/]+\.(?:webp|jpg)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "doomsday-images-v1",
              expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
});

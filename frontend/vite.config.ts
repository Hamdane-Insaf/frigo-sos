import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "Frigo SOS",
        short_name: "Frigo SOS",

        description:
          "Gérez vos ingrédients et découvrez des recettes personnalisées.",

        theme_color: "#FFFCF5",
        background_color: "#FFFCF5",

        display: "standalone",
        start_url: "/",

        icons: [
          {
            src: "/icons/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});